import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

async function readDataFile(filename) {
  const candidates = [
    path.resolve(__dirname, "..", "..", "..", "data", filename),
    path.resolve(process.cwd(), "data", filename),
  ];
  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw);
    } catch {
      // try next path
    }
  }
  throw new Error(`Could not load data/${filename}`);
}

export async function loadBookingContext() {
  const [spa, shop, booking] = await Promise.all([
    readDataFile("spa.json"),
    readDataFile("shop.json"),
    readDataFile("booking.json"),
  ]);
  return { spa, shop, booking };
}

export function parseDurationMinutes(durationStr, fallback = 45) {
  const m = String(durationStr || "").match(/(\d+)/);
  if (!m) return fallback;
  const val = parseInt(m[1], 10);
  return val >= 15 && val <= 240 ? val : fallback;
}

export function parseEuroAmount(priceStr) {
  const m = String(priceStr || "").match(/(\d+(?:[.,]\d+)?)/);
  if (!m) return 0;
  return parseFloat(m[1].replace(",", "."));
}

export function getZonedParts(dateObj, timeZone = "Europe/Helsinki") {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(dateObj);

  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const hour = Number(map.hour) === 24 ? 0 : Number(map.hour);
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: map.weekday,
    hour,
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

export function formatZonedDateStr(dateObj, timeZone = "Europe/Helsinki") {
  const p = getZonedParts(dateObj, timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function zonedWallTimeToUtcMs(dateStr, timeStr, timeZone = "Europe/Helsinki") {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  let guessMs = Date.UTC(y, m - 1, d, hh, mm, 0, 0);
  for (let i = 0; i < 2; i++) {
    const p = getZonedParts(new Date(guessMs), timeZone);
    const observedUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0, 0);
    const wantedUtc = Date.UTC(y, m - 1, d, hh, mm, 0, 0);
    const diff = wantedUtc - observedUtc;
    if (diff === 0) break;
    guessMs += diff;
  }
  return guessMs;
}

export function getWeekdayForDateStr(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return WEEKDAY_NAMES[dt.getUTCDay()];
}

export function isValidDateStr(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ""))) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function isDateWithinBookingWindow(dateStr, bookingCfg, nowMs = Date.now()) {
  if (!isValidDateStr(dateStr)) return false;
  const tz = bookingCfg.timezone || "Europe/Helsinki";
  const todayStr = formatZonedDateStr(new Date(nowMs), tz);
  const maxDays = Number(bookingCfg.maxAdvanceDays) || 60;
  const maxDateObj = new Date(nowMs + maxDays * 86_400_000);
  const maxDateStr = formatZonedDateStr(maxDateObj, tz);
  return dateStr >= todayStr && dateStr <= maxDateStr;
}

export function findCategoryAndService(spa, categoryId, serviceId) {
  const categories = Array.isArray(spa && spa.menuCategories) ? spa.menuCategories : [];
  const cat = categories.find((c) => c.id === categoryId) || null;
  if (!cat) return { category: null, service: null };
  const items = Array.isArray(cat.items) ? cat.items : [];
  const service = items.find((item) => item.id === serviceId) || null;
  return { category: cat, service };
}

export function resolveSelectedAddons(category, addonIndexes = []) {
  const available = Array.isArray(category && category.additionalServices) ? category.additionalServices : [];
  if (!available.length || !Array.isArray(addonIndexes)) return [];
  const seen = new Set();
  const picked = [];
  for (const raw of addonIndexes) {
    const idx = Number(raw);
    if (!Number.isInteger(idx) || idx < 0 || idx >= available.length || seen.has(idx)) continue;
    seen.add(idx);
    picked.push({
      index: idx,
      title: available[idx].title,
      price: available[idx].price,
      priceValue: parseEuroAmount(available[idx].price),
    });
  }
  return picked;
}

export function getEligibleStaff(bookingCfg, categoryId, preferredStaffId = "any") {
  const all = Array.isArray(bookingCfg && bookingCfg.staff) ? bookingCfg.staff : [];
  const matching = all.filter(
    (s) => !Array.isArray(s.categories) || s.categories.length === 0 || s.categories.includes(categoryId)
  );
  if (preferredStaffId && preferredStaffId !== "any") {
    const exact = matching.find((s) => s.id === preferredStaffId);
    return exact ? [exact] : [];
  }
  return matching;
}

function parseHhMmToMin(str) {
  const [h, m] = String(str || "00:00").split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatMinToHhMm(totalMin) {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getShopDayWindow(shop, weekday) {
  const rows = Array.isArray(shop && shop.hours) ? shop.hours : [];
  const match = rows.find((r) => Array.isArray(r.days) && r.days.includes(weekday));
  if (!match || !match.open || !match.close) return null;
  return [match.open, match.close];
}

export function computeAvailableSlots({
  dateStr,
  durationMin,
  bookingCfg,
  shop,
  eligibleStaff,
  staffCalendarMap,
  busyByCalendar = {},
  nowMs = Date.now(),
}) {
  const tz = bookingCfg.timezone || "Europe/Helsinki";
  const intervalMin = Math.max(15, Number(bookingCfg.slotIntervalMin) || 30);
  const bufferMin = Math.max(0, Number(bookingCfg.bufferMin) || 15);
  const leadTimeMs = Math.max(0, Number(bookingCfg.minLeadTimeMin) || 60) * 60_000;
  const weekday = getWeekdayForDateStr(dateStr);
  const shopWindow = getShopDayWindow(shop, weekday);

  if (!shopWindow || !eligibleStaff.length) {
    return [];
  }

  const shopOpenMin = parseHhMmToMin(shopWindow[0]);
  const shopCloseMin = parseHhMmToMin(shopWindow[1]);

  // Compute each staff member's clamped working window for this weekday
  const staffWindows = [];
  let minStart = Infinity;
  let maxEnd = -Infinity;

  for (const member of eligibleStaff) {
    const memberHours = member.hours && member.hours[weekday];
    if (member.hours && memberHours === null) continue; // Staff off on this weekday
    const wStart = memberHours ? Math.max(shopOpenMin, parseHhMmToMin(memberHours[0])) : shopOpenMin;
    const wEnd = memberHours ? Math.min(shopCloseMin, parseHhMmToMin(memberHours[1])) : shopCloseMin;
    if (wEnd - wStart < durationMin) continue;
    staffWindows.push({
      member,
      calendarId: staffCalendarMap[member.id] || "",
      startMin: wStart,
      endMin: wEnd,
    });
    if (wStart < minStart) minStart = wStart;
    if (wEnd > maxEnd) maxEnd = wEnd;
  }

  if (!staffWindows.length) return [];

  const slots = [];
  const minBookableMs = nowMs + leadTimeMs;
  const durationMs = durationMin * 60_000;
  const bufferMs = bufferMin * 60_000;

  for (let startMin = minStart; startMin + durationMin <= maxEnd; startMin += intervalMin) {
    const timeStr = formatMinToHhMm(startMin);
    const slotStartMs = zonedWallTimeToUtcMs(dateStr, timeStr, tz);
    const slotEndMs = slotStartMs + durationMs;

    if (slotStartMs < minBookableMs) continue;

    const freeStaffIds = [];
    for (const sw of staffWindows) {
      if (startMin < sw.startMin || startMin + durationMin > sw.endMin) continue;
      const busyList = sw.calendarId ? busyByCalendar[sw.calendarId] || [] : [];
      // Ensure treatment + turnaround buffer doesn't overlap existing Google Calendar events
      const conflict = busyList.some(
        (b) => slotStartMs < b.endMs + bufferMs && slotEndMs + bufferMs > b.startMs
      );
      if (!conflict) {
        freeStaffIds.push(sw.member.id);
      }
    }

    if (freeStaffIds.length > 0) {
      slots.push({
        time: timeStr,
        startIso: new Date(slotStartMs).toISOString(),
        endIso: new Date(slotEndMs).toISOString(),
        availableStaffIds: freeStaffIds,
      });
    }
  }

  return slots;
}

export function generateBookingRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(4);
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return `AAVA-${code}`;
}

function escapeIcsText(str) {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function toIcsUtcStamp(isoStr) {
  return new Date(isoStr).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function buildIcsInvite({ bookingRef, summary, description, location, startIso, endIso }) {
  const uid = `${bookingRef.toLowerCase()}@aavafloristi.fi`;
  const nowStamp = toIcsUtcStamp(new Date().toISOString());
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aava Floristi & Spa//Web Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toIcsUtcStamp(startIso)}`,
    `DTEND:${toIcsUtcStamp(endIso)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
