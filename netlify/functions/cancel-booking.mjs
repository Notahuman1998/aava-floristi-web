import { loadBookingContext } from "./_lib/booking-engine.mjs";
import { deleteCalendarEvent, getCalendarEvent } from "./_lib/gcal.mjs";
import { sendCancellationAlertToOwner } from "./_lib/mailer.mjs";
import { getSigningSecret, isSameOrigin, jsonResponse, verifyCancelToken } from "./_lib/security.mjs";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function htmlPage(title, heading, bodyHtml, status = 200) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} | Aava Floristi &amp; Spa</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #151A17; color: #1A221E; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    .card { width: 100%; max-width: 480px; background: #F4EFE6; border: 1px solid rgba(26,34,30,.24); border-radius: 8px; padding: 10px; }
    .inner { border: 1px dashed rgba(26,34,30,.26); border-radius: 5px; padding: 28px 24px; }
    h1 { margin: 0 0 10px; font-size: 1.5rem; font-family: Georgia, serif; }
    p { margin: 0 0 14px; color: #3C4A43; line-height: 1.55; font-size: 0.95rem; }
    .btn { display: inline-block; padding: 12px 20px; border-radius: 6px; border: 0; background: #A82E55; color: #FFF; font-weight: 600; font-size: 0.95rem; cursor: pointer; text-decoration: none; }
    .btn:hover { background: #8E2346; }
    .link { color: #9E264E; font-weight: 600; text-decoration: none; margin-left: 14px; font-size: 0.9rem; }
  </style>
</head>
<body>
  <main class="card"><div class="inner">
    <h1>${escapeHtml(heading)}</h1>
    ${bodyHtml}
  </div></main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export default async (req) => {
  const url = new URL(req.url);
  const signingSecret = getSigningSecret();

  if (req.method === "GET") {
    const token = url.searchParams.get("token") || "";
    const lang = url.searchParams.get("lang") === "fi" ? "fi" : "en";
    const parsed = signingSecret ? verifyCancelToken(token, signingSecret) : null;

    if (!parsed || !parsed.cal || !parsed.ev) {
      return htmlPage(
        lang === "fi" ? "Virheellinen linkki" : "Invalid Link",
        lang === "fi" ? "Peruutuslinkki ei ole voimassa" : "Cancellation Link Invalid",
        `<p>${
          lang === "fi"
            ? "Linkki on vanhentunut tai virheellinen. Soita tai lähetä WhatsApp-viesti myymälään: +358 41 319 1686."
            : "This cancellation link is invalid or expired. Please call or WhatsApp us at +358 41 319 1686."
        }</p><a href="/" class="btn">${lang === "fi" ? "Takaisin etusivulle" : "Return to Website"}</a>`,
        400
      );
    }

    const ref = parsed.ref || "";
    return htmlPage(
      lang === "fi" ? "Peruuta varaus" : "Cancel Booking",
      lang === "fi" ? `Peruuta varaus ${ref}?` : `Cancel Booking ${ref}?`,
      `<p>${
        lang === "fi"
          ? "Vahvista peruutus painamalla alla olevaa painiketta. Peruutus on ilmainen viimeistään 12 tuntia ennen varattua aikaa."
          : "Click below to confirm cancelling your appointment. Free cancellation is available up to 12 hours before your visit."
      }</p>
      <form method="POST" action="/api/cancel-booking">
        <input type="hidden" name="token" value="${escapeHtml(token)}">
        <input type="hidden" name="lang" value="${escapeHtml(lang)}">
        <button type="submit" class="btn">${lang === "fi" ? "Vahvista peruutus" : "Confirm Cancellation"}</button>
        <a href="/" class="link">${lang === "fi" ? "Pidä varaus" : "Keep Booking"}</a>
      </form>`,
      200
    );
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  if (!isSameOrigin(req)) {
    return jsonResponse({ error: "Cross-origin requests are not allowed." }, 403);
  }

  const contentType = req.headers.get("content-type") || "";
  let token = "";
  let lang = "en";
  const wantsJson = contentType.includes("application/json");

  if (wantsJson) {
    try {
      const body = await req.json();
      token = String((body && body.token) || "");
      lang = body && body.lang === "fi" ? "fi" : "en";
    } catch {
      return jsonResponse({ error: "Invalid request." }, 400);
    }
  } else {
    const form = await req.formData().catch(() => null);
    token = form ? String(form.get("token") || "") : "";
    lang = form && form.get("lang") === "fi" ? "fi" : "en";
  }

  const parsed = signingSecret ? verifyCancelToken(token, signingSecret) : null;
  if (!parsed || !parsed.cal || !parsed.ev) {
    return wantsJson
      ? jsonResponse({ error: "Invalid cancellation token." }, 400)
      : htmlPage("Invalid Link", "Invalid Cancellation Link", "<p>Please contact us at +358 41 319 1686.</p>", 400);
  }

  try {
    const { booking } = await loadBookingContext();
    const noticeHours = Number(booking.cancellationNoticeHours) || 12;
    const startMs = Date.parse(parsed.start || "");
    if (Number.isFinite(startMs) && startMs - Date.now() < noticeHours * 3600_000) {
      const msg =
        lang === "fi"
          ? `Aikaan on alle ${noticeHours} tuntia. Ota yhteyttä suoraan puhelimitse tai WhatsAppilla: +358 41 319 1686.`
          : `Your appointment is within ${noticeHours} hours. Please call or WhatsApp us directly at +358 41 319 1686.`;
      return wantsJson
        ? jsonResponse({ error: msg }, 400)
        : htmlPage("Too Late to Cancel Online", lang === "fi" ? "Ota yhteyttä myymälään" : "Please Contact the Boutique", `<p>${escapeHtml(msg)}</p><a href="/" class="btn">Back</a>`, 400);
    }

    let eventMeta = null;
    try {
      eventMeta = await getCalendarEvent(parsed.cal, parsed.ev);
    } catch (e) {
      if (e && (e.status === 404 || e.status === 410)) {
        const msg = lang === "fi" ? "Tämä varaus on jo peruutettu." : "This booking was already cancelled.";
        return wantsJson
          ? jsonResponse({ ok: true, alreadyCancelled: true, message: msg })
          : htmlPage("Already Cancelled", msg, `<p></p><a href="/" class="btn">${lang === "fi" ? "Etusivulle" : "Return Home"}</a>`);
      }
      throw e;
    }

    await deleteCalendarEvent(parsed.cal, parsed.ev);

    const priv = (eventMeta && eventMeta.extendedProperties && eventMeta.extendedProperties.private) || {};
    await sendCancellationAlertToOwner({
      bookingRef: parsed.ref || priv.bookingRef || "",
      summary: (eventMeta && eventMeta.summary) || priv.serviceTitle || "",
      startIso: parsed.start || (eventMeta && eventMeta.start && eventMeta.start.dateTime) || "",
      customerName: priv.customerName || "",
      customerPhone: priv.customerPhone || "",
    }).catch(() => {});

    const okMsg =
      lang === "fi"
        ? `Varaus ${parsed.ref || ""} on nyt peruutettu. Tervetuloa varaamaan uusi aika myöhemmin!`
        : `Booking ${parsed.ref || ""} has been cancelled. We hope to welcome you another time!`;

    return wantsJson
      ? jsonResponse({ ok: true, bookingRef: parsed.ref || "", message: okMsg })
      : htmlPage(
          lang === "fi" ? "Varaus peruutettu" : "Booking Cancelled",
          lang === "fi" ? "Varaus peruutettu" : "Booking Cancelled",
          `<p>${escapeHtml(okMsg)}</p><a href="/#visit" class="btn">${lang === "fi" ? "Varaa uusi aika" : "Book a New Time"}</a>`
        );
  } catch (err) {
    console.error("Cancel booking error:", err);
    return wantsJson
      ? jsonResponse({ error: "Could not cancel booking right now." }, 502)
      : htmlPage("Error", "Could Not Complete Cancellation", "<p>Please call or WhatsApp +358 41 319 1686.</p>", 502);
  }
};

export const config = {
  path: "/api/cancel-booking",
};
