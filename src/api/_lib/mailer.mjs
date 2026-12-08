import { getEnv } from "./security.mjs";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendResendEmail(payload) {
  const apiKey = getEnv("RESEND_API_KEY").trim();
  if (!apiKey) return { sent: false, reason: "RESEND_API_KEY not configured" };

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("Resend email error:", res.status, errText.slice(0, 200));
    return { sent: false, reason: `HTTP ${res.status}` };
  }
  const data = await res.json().catch(() => ({}));
  return { sent: true, id: data.id || null };
}

export async function sendBookingEmails({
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
  staffName,
  dateStr,
  timeStr,
  notes,
  address,
  shopPhone,
  cancelUrl,
  icsContent,
}) {
  const apiKey = getEnv("RESEND_API_KEY").trim();
  if (!apiKey) {
    return { customerEmailSent: false, ownerEmailSent: false };
  }

  const fromEmail = getEnv("RESEND_FROM_EMAIL").trim() || "Aava Floristi & Spa <onboarding@resend.dev>";
  const ownerEmail = getEnv("OWNER_BOOKING_EMAIL").trim();
  const isFi = lang === "fi";

  const addonLine = addonNames && addonNames.length
    ? (isFi ? `Lisäpalvelut: ${addonNames.join(", ")}` : `Add-ons: ${addonNames.join(", ")}`)
    : "";

  const attachments = icsContent
    ? [
        {
          filename: `${bookingRef}.ics`,
          content: Buffer.from(icsContent, "utf8").toString("base64"),
        },
      ]
    : [];

  let customerEmailSent = false;
  if (customerEmail) {
    const subject = isFi
      ? `Varausvahvistus ${bookingRef} — ${serviceTitle} (${dateStr} klo ${timeStr})`
      : `Booking Confirmed ${bookingRef} — ${serviceTitle} (${dateStr} at ${timeStr})`;

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1A221E; max-width: 560px; margin: 0 auto; padding: 24px; background: #FAF8F3; border: 1px solid #D9D2C5; border-radius: 8px;">
        <h2 style="margin: 0 0 8px; color: #1A221E;">Aava Floristi &amp; Spa</h2>
        <p style="margin: 0 0 18px; color: #3C4A43;">
          ${isFi ? "Kiitos varauksestasi! Lämmin kahvi odottaa sinua hoitohuoneessamme." : "Thank you for booking directly with us! Warm kahvi awaits in our quiet studio."}
        </p>
        <div style="background: #FFFFFF; border: 1px dashed #B8B0A0; border-radius: 6px; padding: 16px; margin-bottom: 18px;">
          <p style="margin: 0 0 6px;"><strong>${isFi ? "Varausnumero" : "Booking Reference"}:</strong> ${escapeHtml(bookingRef)}</p>
          <p style="margin: 0 0 6px;"><strong>${isFi ? "Palvelu" : "Treatment"}:</strong> ${escapeHtml(serviceTitle)} (${escapeHtml(categoryLabel)})</p>
          ${addonLine ? `<p style="margin: 0 0 6px;"><strong>${escapeHtml(addonLine)}</strong></p>` : ""}
          <p style="margin: 0 0 6px;"><strong>${isFi ? "Aika" : "Date & Time"}:</strong> ${escapeHtml(dateStr)} · ${escapeHtml(timeStr)} (${durationMin} min)</p>
          <p style="margin: 0 0 6px;"><strong>${isFi ? "Tekijä" : "Specialist"}:</strong> ${escapeHtml(staffName)}</p>
          <p style="margin: 0;"><strong>${isFi ? "Hinta" : "Price"}:</strong> ${escapeHtml(priceDisplay)}</p>
        </div>
        <p style="margin: 0 0 14px; font-size: 14px; color: #3C4A43;">
          <strong>${isFi ? "Osoite" : "Address"}:</strong> ${escapeHtml(address)}<br>
          <strong>${isFi ? "Puhelin / WhatsApp" : "Phone / WhatsApp"}:</strong> ${escapeHtml(shopPhone)}
        </p>
        ${
          cancelUrl
            ? `<p style="margin: 16px 0 0; font-size: 13px; color: #505F57;">
                ${isFi ? "Tarvitseeko perua aika (viim. 12 h ennen)?" : "Need to cancel (up to 12 hours before)?"}
                <a href="${escapeHtml(cancelUrl)}" style="color: #A82E55; font-weight: 600;">${isFi ? "Peruuta varaus tästä" : "Cancel booking here"}</a>
              </p>`
            : ""
        }
      </div>
    `;

    const res = await sendResendEmail({
      from: fromEmail,
      to: [customerEmail],
      subject,
      html,
      attachments,
    });
    customerEmailSent = res.sent;
  }

  let ownerEmailSent = false;
  if (ownerEmail) {
    const ownerHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1A221E; max-width: 560px; padding: 20px;">
        <h2 style="margin: 0 0 12px;">New Web Booking · ${escapeHtml(bookingRef)}</h2>
        <p style="margin: 0 0 6px;"><strong>Service:</strong> ${escapeHtml(serviceTitle)} (${escapeHtml(categoryLabel)})</p>
        ${addonLine ? `<p style="margin: 0 0 6px;"><strong>${escapeHtml(addonLine)}</strong></p>` : ""}
        <p style="margin: 0 0 6px;"><strong>When:</strong> ${escapeHtml(dateStr)} at ${escapeHtml(timeStr)} (${durationMin} min)</p>
        <p style="margin: 0 0 6px;"><strong>Specialist:</strong> ${escapeHtml(staffName)}</p>
        <p style="margin: 0 0 6px;"><strong>Price:</strong> ${escapeHtml(priceDisplay)}</p>
        <hr style="border: 0; border-top: 1px solid #DDD; margin: 14px 0;">
        <p style="margin: 0 0 6px;"><strong>Customer:</strong> ${escapeHtml(customerName)}</p>
        <p style="margin: 0 0 6px;"><strong>Phone:</strong> <a href="tel:${escapeHtml(customerPhone)}">${escapeHtml(customerPhone)}</a></p>
        ${customerEmail ? `<p style="margin: 0 0 6px;"><strong>Email:</strong> ${escapeHtml(customerEmail)}</p>` : ""}
        ${notes ? `<p style="margin: 0 0 6px;"><strong>Notes:</strong> ${escapeHtml(notes)}</p>` : ""}
      </div>
    `;

    const res = await sendResendEmail({
      from: fromEmail,
      to: [ownerEmail],
      reply_to: customerEmail || undefined,
      subject: `New Booking ${bookingRef}: ${serviceTitle} — ${dateStr} ${timeStr} (${staffName})`,
      html: ownerHtml,
    });
    ownerEmailSent = res.sent;
  }

  return { customerEmailSent, ownerEmailSent };
}

export async function sendCancellationAlertToOwner({ bookingRef, summary, startIso, customerName, customerPhone }) {
  const apiKey = getEnv("RESEND_API_KEY").trim();
  const ownerEmail = getEnv("OWNER_BOOKING_EMAIL").trim();
  if (!apiKey || !ownerEmail) return false;
  const fromEmail = getEnv("RESEND_FROM_EMAIL").trim() || "Aava Floristi & Spa <onboarding@resend.dev>";

  const res = await sendResendEmail({
    from: fromEmail,
    to: [ownerEmail],
    subject: `Booking Cancelled: ${bookingRef} (${summary || ""})`,
    html: `
      <p>Booking <strong>${escapeHtml(bookingRef)}</strong> was cancelled via self-service link.</p>
      <p><strong>Details:</strong> ${escapeHtml(summary)}<br>
      <strong>Start:</strong> ${escapeHtml(startIso)}<br>
      <strong>Customer:</strong> ${escapeHtml(customerName || "")} ${escapeHtml(customerPhone || "")}</p>
    `,
  });
  return res.sent;
}

// Replaces Netlify Forms: website inquiries are emailed straight to the owner.
export async function sendInquiryToOwner({ name, phone, service, message }) {
  const apiKey = getEnv("RESEND_API_KEY").trim();
  const ownerEmail = getEnv("OWNER_BOOKING_EMAIL").trim();
  if (!apiKey || !ownerEmail) return { sent: false, reason: "not-configured" };
  const fromEmail = getEnv("RESEND_FROM_EMAIL").trim() || "Aava Floristi & Spa <onboarding@resend.dev>";

  return sendResendEmail({
    from: fromEmail,
    to: [ownerEmail],
    subject: `Website inquiry: ${name} (${service || "general"})`,
    html: `
      <p><strong>New inquiry from the website</strong></p>
      <p><strong>Name:</strong> ${escapeHtml(name)}<br>
      <strong>Phone:</strong> ${escapeHtml(phone)}<br>
      <strong>Service:</strong> ${escapeHtml(service)}</p>
      <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
    `,
  });
}
