import {
  computeAvailableSlots,
  findCategoryAndService,
  getEligibleStaff,
  isDateWithinBookingWindow,
  loadBookingContext,
  parseDurationMinutes,
  zonedWallTimeToUtcMs,
} from "./_lib/booking-engine.mjs";
import { isGcalConfigured, queryFreeBusy, resolveStaffCalendarId } from "./_lib/gcal.mjs";
import { jsonResponse } from "./_lib/security.mjs";

export default async (req) => {
  if (req.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const url = new URL(req.url);
    const dateStr = (url.searchParams.get("date") || "").trim();
    const categoryId = (url.searchParams.get("categoryId") || "").trim();
    const serviceId = (url.searchParams.get("serviceId") || "").trim();
    const staffId = (url.searchParams.get("staffId") || "any").trim();

    const { spa, shop, booking } = await loadBookingContext();

    if (!isDateWithinBookingWindow(dateStr, booking)) {
      return jsonResponse({ error: "Selected date is outside the bookable window." }, 400);
    }

    const { category, service } = findCategoryAndService(spa, categoryId, serviceId);
    if (!category || !service) {
      return jsonResponse({ error: "Selected treatment was not found." }, 400);
    }

    const durationMin = parseDurationMinutes(service.duration, 45);
    const allCategoryStaff = getEligibleStaff(booking, category.id, "any");
    const eligibleStaff = getEligibleStaff(booking, category.id, staffId);

    const staffCalendarMap = {};
    for (const member of eligibleStaff) {
      staffCalendarMap[member.id] = resolveStaffCalendarId(member);
    }

    const live = isGcalConfigured(booking.staff || []);
    let busyByCalendar = {};

    if (live && eligibleStaff.length) {
      const tz = booking.timezone || "Europe/Helsinki";
      const dayStartMs = zonedWallTimeToUtcMs(dateStr, "00:00", tz);
      const dayEndMs = zonedWallTimeToUtcMs(dateStr, "23:59", tz) + 60_000;
      const calIds = Object.values(staffCalendarMap).filter(Boolean);
      busyByCalendar = await queryFreeBusy(
        calIds,
        new Date(dayStartMs).toISOString(),
        new Date(dayEndMs).toISOString(),
        tz
      );
    }

    const slots = computeAvailableSlots({
      dateStr,
      durationMin,
      bookingCfg: booking,
      shop,
      eligibleStaff,
      staffCalendarMap,
      busyByCalendar,
    });

    return jsonResponse({
      live,
      setupRequired: !live,
      date: dateStr,
      timezone: booking.timezone || "Europe/Helsinki",
      durationMin,
      service: {
        id: service.id,
        categoryId: category.id,
        title: service.title,
        price: service.price,
        duration: service.duration || `${durationMin} min`,
      },
      staffOptions: allCategoryStaff.map((s) => ({
        id: s.id,
        name: s.name,
        role: s.role,
      })),
      slots,
    });
  } catch (err) {
    console.error("Availability error:", err);
    return jsonResponse(
      { error: "Could not check calendar availability right now. Please try again or call us." },
      502
    );
  }
};

export const config = {
  path: "/api/availability",
};
