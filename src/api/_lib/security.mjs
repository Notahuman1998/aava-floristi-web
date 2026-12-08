import crypto from "node:crypto";

export const COOKIE_NAME = "aava_owner_session";
export const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
export const MAX_IMAGE_BYTES = Math.floor(2.5 * 1024 * 1024); // 2.5 MB
export const MAX_IMAGES_PER_PUBLISH = 10;

// Strictly allow-listed everyday shop content files for Owner Edit Mode.
// Seasonal campaigns (data/campaign.json) are managed separately by the designer.
export const ALLOWED_JSON_FILES = new Set([
  "data/shop.json",
  "data/flowers.json",
  "data/spa.json",
  "data/gift-story.json",
  "data/booking.json",
]);

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 6;
const failedLoginMap = new Map();

const BOOKING_WINDOW_MS = 15 * 60 * 1000;
const MAX_BOOKINGS_PER_WINDOW = 8;
const bookingRateMap = new Map();

// On Cloudflare Workers, vars and secrets are exposed on process.env
// (nodejs_compat + compatibility_date >= 2025-04-01).
export function getEnv(name) {
  const val = typeof process !== "undefined" && process.env ? process.env[name] : undefined;
  return val === undefined || val === null ? "" : String(val);
}

export function getSigningSecret() {
  const explicit = getEnv("SESSION_SECRET");
  if (explicit && explicit.length >= 16) return explicit;
  const pwd = getEnv("OWNER_PASSWORD");
  const gh = getEnv("GITHUB_TOKEN");
  if (!pwd) return "";
  return crypto.createHash("sha256").update(`aava-session-v1:${pwd}:${gh}`).digest("hex");
}

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export function isRequestHttps(req) {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return true;
  }
}

export function isSameOrigin(req) {
  const reqOrigin = new URL(req.url).origin;
  const origin = req.headers.get("origin");
  if (origin) {
    return origin === reqOrigin;
  }
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }
  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin === reqOrigin;
    } catch {
      return false;
    }
  }
  return true;
}

export function verifyPassword(candidate, expected) {
  if (typeof candidate !== "string" || typeof expected !== "string" || !expected.length) {
    return false;
  }
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function signSession(secret, ttlSeconds = SESSION_TTL_SECONDS) {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({ role: "owner", iat: now, exp: now + ttlSeconds })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token, secret) {
  if (!token || !secret || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest();
  let actual;
  try {
    actual = Buffer.from(sig, "base64url");
  } catch {
    return false;
  }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    return parsed.role === "owner" && typeof parsed.exp === "number" && parsed.exp > now;
  } catch {
    return false;
  }
}

export function getSessionCookie(req) {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === COOKIE_NAME) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return "";
}

export function buildSessionCookie(token, isHttps) {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isHttps) attrs.push("Secure");
  return attrs.join("; ");
}

export function buildLogoutCookie(isHttps) {
  const attrs = [
    `${COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ];
  if (isHttps) attrs.push("Secure");
  return attrs.join("; ");
}

export function getClientIp(req, context) {
  if (context && context.ip) return String(context.ip);
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return "unknown";
}

export function checkRateLimit(ip) {
  const now = Date.now();
  const rec = failedLoginMap.get(ip);
  if (!rec) return { blocked: false, retryAfterSec: 0 };
  const recent = rec.filter((ts) => now - ts < LOGIN_WINDOW_MS);
  if (recent.length === 0) {
    failedLoginMap.delete(ip);
    return { blocked: false, retryAfterSec: 0 };
  }
  failedLoginMap.set(ip, recent);
  if (recent.length >= MAX_FAILED_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((LOGIN_WINDOW_MS - (now - oldest)) / 1000));
    return { blocked: true, retryAfterSec };
  }
  return { blocked: false, retryAfterSec: 0 };
}

export function recordFailedLogin(ip) {
  const now = Date.now();
  const rec = (failedLoginMap.get(ip) || []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  rec.push(now);
  failedLoginMap.set(ip, rec);
}

export function clearFailedLogins(ip) {
  failedLoginMap.delete(ip);
}

export function checkBookingRateLimit(ip) {
  const now = Date.now();
  const recent = (bookingRateMap.get(ip) || []).filter((ts) => now - ts < BOOKING_WINDOW_MS);
  if (recent.length >= MAX_BOOKINGS_PER_WINDOW) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((BOOKING_WINDOW_MS - (now - oldest)) / 1000));
    bookingRateMap.set(ip, recent);
    return { blocked: true, retryAfterSec };
  }
  recent.push(now);
  bookingRateMap.set(ip, recent);
  return { blocked: false, retryAfterSec: 0 };
}

export function signCancelToken(data, secret) {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(`cancel:${payload}`).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyCancelToken(token, secret) {
  if (!token || !secret || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", secret).update(`cancel:${payload}`).digest();
  let actual;
  try {
    actual = Buffer.from(sig, "base64url");
  } catch {
    return null;
  }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export function sanitizeImageName(rawName) {
  const base = String(rawName || "")
    .split(/[\\/]/)
    .pop()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+/g, "-");
  if (!/^[a-z0-9][a-z0-9._-]{0,70}\.(jpg|jpeg|png|webp)$/.test(base)) {
    return null;
  }
  if (base.includes("..")) return null;
  return base;
}

function hasValidImageSignature(buf, ext) {
  if (!buf || buf.length < 12) return false;
  if (ext === "jpg" || ext === "jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === "png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (ext === "webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export function validateImageUpload(filename, dataUrl) {
  const safeName = sanitizeImageName(filename);
  if (!safeName) {
    throw new Error(`Invalid image filename: ${filename}`);
  }
  const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
  if (!match) {
    throw new Error(`Invalid image data format for ${safeName}`);
  }
  const base64 = match[2];
  const buf = Buffer.from(base64, "base64");
  if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) {
    throw new Error(`Image ${safeName} exceeds the 2.5 MB upload limit.`);
  }
  const ext = safeName.split(".").pop();
  if (!hasValidImageSignature(buf, ext)) {
    throw new Error(`File ${safeName} is not a valid ${ext.toUpperCase()} image.`);
  }
  return {
    safeName,
    repoPath: `assets/images/${safeName}`,
    publicPath: `/assets/images/${safeName}`,
    base64,
  };
}
