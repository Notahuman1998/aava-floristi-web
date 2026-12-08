import crypto from "node:crypto";
import { getEnv } from "./security.mjs";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GCAL_API_BASE = "https://www.googleapis.com/calendar/v3";
const GCAL_SCOPE = "https://www.googleapis.com/auth/calendar";

let cachedToken = null;
let cachedTokenExpMs = 0;

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

function normalizePrivateKey(raw) {
  let key = String(raw || "").trim();
  if (!key) return "";
  // Strip accidental surrounding quotes from env copy-paste
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n");
}

export function getGcalCredentials() {
  const email = getEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL").trim();
  const privateKey = normalizePrivateKey(getEnv("GOOGLE_PRIVATE_KEY"));
  const defaultCalendarId = getEnv("GOOGLE_CALENDAR_ID").trim();
  return { email, privateKey, defaultCalendarId };
}

export function isGcalConfigured(staffList = []) {
  const { email, privateKey, defaultCalendarId } = getGcalCredentials();
  if (!email || !privateKey) return false;
  if (defaultCalendarId) return true;
  return staffList.some((s) => s.calendarEnvKey && getEnv(s.calendarEnvKey).trim());
}

export function resolveStaffCalendarId(staffMember) {
  if (staffMember && staffMember.calendarEnvKey) {
    const specific = getEnv(staffMember.calendarEnvKey).trim();
    if (specific) return specific;
  }
  return getEnv("GOOGLE_CALENDAR_ID").trim();
}

async function getAccessToken() {
  const now = Date.now();
  if (cachedToken && now < cachedTokenExpMs - 60_000) {
    return cachedToken;
  }

  const { email, privateKey } = getGcalCredentials();
  if (!email || !privateKey) {
    throw new Error("Google Calendar service account credentials are not configured.");
  }

  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(
    JSON.stringify({
      iss: email,
      scope: GCAL_SCOPE,
      aud: GOOGLE_TOKEN_URL,
      iat,
      exp,
    })
  );

  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const signature = signer.sign(privateKey).toString("base64url");
  const assertion = `${unsigned}.${signature}`;

  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Google OAuth failed (${res.status}): ${txt.slice(0, 220)}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  cachedTokenExpMs = now + (Number(data.expires_in) || 3500) * 1000;
  return cachedToken;
}

async function gcalFetch(path, options = {}) {
  const token = await getAccessToken();
  const res = await fetch(`${GCAL_API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (res.status === 204) return null;
  const text = await res.text().catch(() => "");
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  if (!res.ok) {
    const errMsg = (parsed && parsed.error && parsed.error.message) || text.slice(0, 200);
    const err = new Error(`Google Calendar API ${res.status}: ${errMsg}`);
    err.status = res.status;
    throw err;
  }
  return parsed;
}

export async function queryFreeBusy(calendarIds, timeMinIso, timeMaxIso, timeZone = "Europe/Helsinki") {
  const uniqueIds = Array.from(new Set(calendarIds.filter(Boolean)));
  if (!uniqueIds.length) return {};

  const data = await gcalFetch("/freeBusy", {
    method: "POST",
    body: JSON.stringify({
      timeMin: timeMinIso,
      timeMax: timeMaxIso,
      timeZone,
      items: uniqueIds.map((id) => ({ id })),
    }),
  });

  const out = {};
  const cals = (data && data.calendars) || {};
  for (const id of uniqueIds) {
    const entry = cals[id] || {};
    if (entry.errors && entry.errors.length) {
      throw new Error(`Calendar access error for ${id}: ${entry.errors[0].reason || "unavailable"}`);
    }
    out[id] = (entry.busy || []).map((b) => ({
      startMs: Date.parse(b.start),
      endMs: Date.parse(b.end),
    }));
  }
  return out;
}

export async function createCalendarEvent(calendarId, eventBody) {
  const enc = encodeURIComponent(calendarId);
  return gcalFetch(`/calendars/${enc}/events`, {
    method: "POST",
    body: JSON.stringify(eventBody),
  });
}

export async function listCalendarEvents(calendarId, timeMinIso, timeMaxIso) {
  const enc = encodeURIComponent(calendarId);
  const qs = new URLSearchParams({
    timeMin: timeMinIso,
    timeMax: timeMaxIso,
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "150",
  });
  const data = await gcalFetch(`/calendars/${enc}/events?${qs.toString()}`);
  return (data && data.items) || [];
}

export async function getCalendarEvent(calendarId, eventId) {
  const encCal = encodeURIComponent(calendarId);
  const encEv = encodeURIComponent(eventId);
  return gcalFetch(`/calendars/${encCal}/events/${encEv}`);
}

export async function deleteCalendarEvent(calendarId, eventId) {
  const encCal = encodeURIComponent(calendarId);
  const encEv = encodeURIComponent(eventId);
  return gcalFetch(`/calendars/${encCal}/events/${encEv}`, {
    method: "DELETE",
  });
}
