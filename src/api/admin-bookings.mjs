import { loadBookingContext } from "./_lib/booking-engine.mjs";
import { deleteCalendarEvent, isGcalConfigured, listCalendarEvents, resolveStaffCalendarId } from "./_lib/gcal.mjs";
import {
  getSessionCookie,
  getSigningSecret,
  isSameOrigin,
  jsonResponse,
  verifySession,
} from "./_lib/security.mjs";

export default async (req) => {
  const signingSecret = getSigningSecret();
  const token = getSessionCookie(req);
  if (!signingSecret || !verifySession(token, signingSecret)) {
    return jsonResponse({ error: "Owner authentication required." }, 401);
  }

  try {
    const { booking } = await loadBookingContext();
    const staffList = Array.isArray(booking.staff) ? booking.staff : [];
    const configured = isGcalConfigured(staffList);

    const allowedCalendarIds = new Set();
    const calToStaffNames = new Map();
    for (const s of staffList) {
      const calId = resolveStaffCalendarId(s);
      if (calId) {
        allowedCalendarIds.add(calId);
        const list = calToStaffNames.get(calId) || [];
        list.push(s.name);
        calToStaffNames.set(calId, list);
      }
    }

    if (req.method === "GET") {
      if (!configured || !allowedCalendarIds.size) {
        return jsonResponse({
          configured: false,
          bookings: [],
          message: "Google Calendar environment variables are not configured in Cloudflare yet.",
        });
      }

      const nowMs = Date.now();
      const timeMinIso = new Date(nowMs - 3600_000).toISOString();
      const timeMaxIso = new Date(nowMs + 30 * 86_400_000).toISOString();

      const allItems = [];
      for (const calId of allowedCalendarIds) {
        const events = await listCalendarEvents(calId, timeMinIso, timeMaxIso);
        for (const ev of events) {
          if (ev.status === "cancelled") continue;
          const priv = (ev.extendedProperties && ev.extendedProperties.private) || {};
          const startIso = (ev.start && (ev.start.dateTime || ev.start.date)) || "";
          const endIso = (ev.end && (ev.end.dateTime || ev.end.date)) || "";
          allItems.push({
            eventId: ev.id,
            calendarId: calId,
            isWebBooking: priv.aavaBooking === "1",
            bookingRef: priv.bookingRef || "",
            summary: ev.summary || "",
            serviceTitle: priv.serviceTitle || ev.summary || "",
            addons: priv.addons || "",
            price: priv.price || "",
            durationMin: priv.durationMin || "",
            staffName: priv.staffName || (calToStaffNames.get(calId) || []).join(" / "),
            customerName: priv.customerName || "",
            customerPhone: priv.customerPhone || "",
            customerEmail: priv.customerEmail || "",
            notes: priv.notes || "",
            startIso,
            endIso,
          });
        }
      }

      allItems.sort((a, b) => Date.parse(a.startIso || 0) - Date.parse(b.startIso || 0));

      return jsonResponse({
        configured: true,
        count: allItems.length,
        bookings: allItems,
      });
    }

    if (req.method === "DELETE") {
      if (!isSameOrigin(req)) {
        return jsonResponse({ error: "Cross-origin requests are not allowed." }, 403);
      }
      let body;
      try {
        body = await req.json();
      } catch {
        return jsonResponse({ error: "Invalid request body." }, 400);
      }
      const calendarId = String((body && body.calendarId) || "").trim();
      const eventId = String((body && body.eventId) || "").trim();
      if (!calendarId || !eventId || !allowedCalendarIds.has(calendarId)) {
        return jsonResponse({ error: "Invalid calendar or event identifier." }, 400);
      }
      await deleteCalendarEvent(calendarId, eventId);
      return jsonResponse({ ok: true, deletedEventId: eventId });
    }

    return jsonResponse({ error: "Method not allowed" }, 405);
  } catch (err) {
    console.error("Admin bookings error:", err);
    return jsonResponse({ error: "Could not access Google Calendar bookings right now." }, 502);
  }
};

export const config = {
  path: "/api/admin-bookings",
};
