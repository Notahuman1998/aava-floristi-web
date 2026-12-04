import {
  buildIcsInvite,
  computeAvailableSlots,
  findCategoryAndService,
  generateBookingRef,
  getEligibleStaff,
  isDateWithinBookingWindow,
  loadBookingContext,
  parseDurationMinutes,
  parseEuroAmount,
  resolveSelectedAddons,
  zonedWallTimeToUtcMs,
} from "./_lib/booking-engine.mjs";
import { createCalendarEvent, isGcalConfigured, queryFreeBusy, resolveStaffCalendarId } from "./_lib/gcal.mjs";
import { sendBookingEmails } from "./_lib/mailer.mjs";
import {
  checkBookingRateLimit,
  getClientIp,
  getSigningSecret,
  isSameOrigin,
  jsonResponse,
  signCancelToken,
} from "./_lib/security.mjs";

function formatPriceTotal(servicePriceStr, addons) {
  const addonsSum = addons.reduce((acc, a) => acc + (a.priceValue || 0), 0);
  if (!addonsSum) return servicePriceStr;
  const baseVal = parseEuroAmount(servicePriceStr);
  if (!baseVal) return `${servicePriceStr} + ${addonsSum}€`;
  const prefix = /^alk\./i.test(String(servicePriceStr || "").trim()) ? "alk. " : "";
  const total = Math.round((baseVal + addonsSum) * 100) / 100;
  return `${prefix}${total}€`;
}

export default async (req, context) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  if (!isSameOrigin(req)) {
    return jsonResponse({ error: "Cross-origin requests are not allowed." }, 403);
  }

  const ip = getClientIp(req, context);
  const limit = checkBookingRateLimit(ip);
  if (limit.blocked) {
    return jsonResponse(
      { error: "Too many booking requests. Please wait a few minutes and try again." },
      429,
      { "Retry-After": String(limit.retryAfterSec) }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400);
  }

  // Honeypot trap for spam bots
  if (body && (body.botField || body.website)) {
    return jsonResponse({ ok: true, bookingRef: "AAVA-OK" }, 200);
  }

  const lang = body && body.lang === "fi" ? "fi" : "en";
  const categoryId = String((body && body.categoryId) || "").trim();
  const serviceId = String((body && body.serviceId) || "").trim();
  const preferredStaffId = String((body && body.staffId) || "any").trim();
  const dateStr = String((body && body.date) || "").trim();
  const timeStr = String((body && body.time) || "").trim();
  const addonIndexes = Array.isArray(body && body.addons) ? body.addons : [];

  const customerName = String((body && body.name) || "").trim().slice(0, 80);
  const customerPhone = String((body && body.phone) || "").trim().slice(0, 40);
  const customerEmail = String((body && body.email) || "").trim().slice(0, 120);
  const notes = String((body && body.notes) || "").trim().slice(0, 500);

  if (customerName.length < 2) {
    return jsonResponse({ error: lang === "fi" ? "Kirjoita nimesi." : "Please enter your name." }, 400);
  }
  if (customerPhone.replace(/[^0-9+]/g, "").length < 6) {
    return jsonResponse(
      { error: lang === "fi" ? "Kirjoita toimiva puhelinnumero." : "Please enter a valid phone number." },
      400
    );
  }
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return jsonResponse(
      { error: lang === "fi" ? "Tarkista sähköpostiosoite." : "Please enter a valid email address." },
      400
    );
  }
  if (!/^\d{2}:\d{2}$/.test(timeStr)) {
    return jsonResponse({ error: lang === "fi" ? "Valitse kellonaika." : "Please select a valid time slot." }, 400);
  }

  try {
    const { spa, shop, booking } = await loadBookingContext();

    if (!isDateWithinBookingWindow(dateStr, booking)) {
      return jsonResponse(
        { error: lang === "fi" ? "Valittu päivämäärä ei ole varattavissa." : "Selected date is outside the bookable range." },
        400
      );
    }

    const { category, service } = findCategoryAndService(spa, categoryId, serviceId);
    if (!category || !service) {
      return jsonResponse({ error: "Selected treatment was not found." }, 400);
    }

    const addons = resolveSelectedAddons(category, addonIndexes);
    const durationMin = parseDurationMinutes(service.duration, 45);
    const priceDisplay = formatPriceTotal(service.price, addons);

    const eligibleStaff = getEligibleStaff(booking, category.id, preferredStaffId);
    if (!eligibleStaff.length) {
      return jsonResponse(
        { error: lang === "fi" ? "Valittu tekijä ei tee tätä hoitoa." : "Selected specialist does not perform this treatment." },
        400
      );
    }

    if (!isGcalConfigured(booking.staff || [])) {
      return jsonResponse(
        {
          error: "Live Google Calendar sync is not connected yet.",
          live: false,
          fallbackToForm: true,
        },
        503
      );
    }

    const staffCalendarMap = {};
    for (const member of eligibleStaff) {
      staffCalendarMap[member.id] = resolveStaffCalendarId(member);
    }

    const tz = booking.timezone || "Europe/Helsinki";
    const dayStartMs = zonedWallTimeToUtcMs(dateStr, "00:00", tz);
    const dayEndMs = zonedWallTimeToUtcMs(dateStr, "23:59", tz) + 60_000;
    const calIds = Object.values(staffCalendarMap).filter(Boolean);

    // Real-time race-condition check right before writing the event
    const busyByCalendar = await queryFreeBusy(
      calIds,
      new Date(dayStartMs).toISOString(),
      new Date(dayEndMs).toISOString(),
      tz
    );

    const openSlots = computeAvailableSlots({
      dateStr,
      durationMin,
      bookingCfg: booking,
      shop,
      eligibleStaff,
      staffCalendarMap,
      busyByCalendar,
    });

    const matchingSlot = openSlots.find((s) => s.time === timeStr);
    if (!matchingSlot || !matchingSlot.availableStaffIds.length) {
      return jsonResponse(
        {
          code: "SLOT_TAKEN",
          error:
            lang === "fi"
              ? "Valitettavasti tämä aika varattiin juuri. Valitse toinen vapaa aika."
              : "Sorry, that time slot was just booked. Please pick another open time.",
        },
        409
      );
    }

    const assignedStaffId = matchingSlot.availableStaffIds[0];
    const assignedStaff = eligibleStaff.find((s) => s.id === assignedStaffId) || eligibleStaff[0];
    const targetCalendarId = staffCalendarMap[assignedStaff.id];

    const bookingRef = generateBookingRef();
    const serviceTitle = (service.title && (service.title[lang] || service.title.fi || service.title.en)) || service.id;
    const serviceTitleFi = (service.title && (service.title.fi || service.title.en)) || serviceTitle;
    const categoryLabel = (category.label && (category.label[lang] || category.label.fi || category.label.en)) || category.id;
    const addonNames = addons.map((a) => (a.title && (a.title[lang] || a.title.fi || a.title.en)) || "");
    const addressLine = (shop.addressLine && (shop.addressLine[lang] || shop.addressLine.en)) || "Puistolantori 1, 00760 Helsinki";

    const descriptionLines = [
      `Booking Ref: ${bookingRef}`,
      `Service: ${serviceTitleFi} (${category.timmaName || categoryLabel})`,
      addonNames.length ? `Add-ons: ${addonNames.join(", ")}` : null,
      `Price: ${priceDisplay}`,
      `Duration: ${durationMin} min`,
      `Specialist: ${assignedStaff.name}`,
      `Customer: ${customerName}`,
      `Phone: ${customerPhone}`,
      customerEmail ? `Email: ${customerEmail}` : null,
      notes ? `Notes: ${notes}` : null,
      "Source: Aava Web Direct Booking (0% commission)",
    ].filter(Boolean);

    const createdEvent = await createCalendarEvent(targetCalendarId, {
      summary: `${serviceTitleFi} — ${customerName} (${assignedStaff.name})`,
      location: addressLine,
      description: descriptionLines.join("\n"),
      start: {
        dateTime: matchingSlot.startIso,
        timeZone: tz,
      },
      end: {
        dateTime: matchingSlot.endIso,
        timeZone: tz,
      },
      extendedProperties: {
        private: {
          aavaBooking: "1",
          bookingRef,
          categoryId: category.id,
          serviceId: service.id,
          serviceTitle: serviceTitleFi,
          addons: addonNames.join(", "),
          price: priceDisplay,
          durationMin: String(durationMin),
          staffId: assignedStaff.id,
          staffName: assignedStaff.name,
          customerName,
          customerPhone,
          customerEmail,
          notes,
          lang,
        },
      },
    });

    const signingSecret = getSigningSecret();
    const origin = new URL(req.url).origin;
    let cancelUrl = "";
    if (signingSecret && createdEvent && createdEvent.id) {
      const cancelToken = signCancelToken(
        {
          cal: targetCalendarId,
          ev: createdEvent.id,
          ref: bookingRef,
          start: matchingSlot.startIso,
        },
        signingSecret
      );
      cancelUrl = `${origin}/api/cancel-booking?token=${encodeURIComponent(cancelToken)}&lang=${lang}`;
    }

    const icsContent = buildIcsInvite({
      bookingRef,
      summary: `Aava Floristi & Spa: ${serviceTitle}`,
      description: descriptionLines.join("\n"),
      location: addressLine,
      startIso: matchingSlot.startIso,
      endIso: matchingSlot.endIso,
    });

    let emailResult = { customerEmailSent: false, ownerEmailSent: false };
    try {
      emailResult = await sendBookingEmails({
        bookingRef,
        lang,
        customerName,
        customerPhone,
        customerEmail,
        serviceTitle,
        categoryLabel,
        addonNames,
        durationMin,
        priceDisplay,
        staffName: assignedStaff.name,
        dateStr,
        timeStr,
        notes,
        address: addressLine,
        shopPhone: shop.phoneDisplay || "+358 41 319 1686",
        cancelUrl,
        icsContent,
      });
    } catch (mailErr) {
      console.error("Email notification error (booking already saved):", mailErr);
    }

    return jsonResponse(
      {
        ok: true,
        live: true,
        bookingRef,
        eventId: createdEvent && createdEvent.id ? createdEvent.id : null,
        date: dateStr,
        time: timeStr,
        startIso: matchingSlot.startIso,
        endIso: matchingSlot.endIso,
        durationMin,
        serviceTitle,
        categoryLabel,
        addons: addonNames,
        price: priceDisplay,
        staffName: assignedStaff.name,
        cancelUrl,
        icsContent,
        emailSent: emailResult.customerEmailSent,
      },
      201
    );
  } catch (err) {
    console.error("Create booking error:", err);
    return jsonResponse(
      {
        error:
          lang === "fi"
            ? "Varauksen tallennus epäonnistui juuri nyt. Voit soittaa tai lähettää WhatsApp-viestin suoraan."
            : "Could not confirm your booking right now. Please call or WhatsApp us directly.",
      },
      502
    );
  }
};

export const config = {
  path: "/api/book",
};
