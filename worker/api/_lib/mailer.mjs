import { getEnv } from "./security.mjs";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendResendEmail(payload, env) {
  const apiKey = getEnv("RESEND_API_KEY", env).trim();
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
    console.error(
      JSON.stringify({
        message: "Resend email error",
        status: res.status,
        detail: errText.slice(0, 200),
      })
    );
    return { sent: false, reason: `HTTP ${res.status}` };
  }
  const data = await res.json().catch(() => ({}));
  return { sent: true, id: data.id || null };
}

// Website flower & gift card inquiries emailed straight to the boutique owner.
export async function sendInquiryToOwner({ name, phone, service, message }, env) {
  const apiKey = getEnv("RESEND_API_KEY", env).trim();
  const ownerEmail = getEnv("OWNER_BOOKING_EMAIL", env).trim();
  if (!apiKey || !ownerEmail) return { sent: false, reason: "not-configured" };
  const fromEmail =
    getEnv("RESEND_FROM_EMAIL", env).trim() || "Aava Floristi & Spa <onboarding@resend.dev>";

  return sendResendEmail(
    {
      from: fromEmail,
      to: [ownerEmail],
      subject: `Website inquiry: ${name} (${service || "general"})`,
      html: `
      <p><strong>New inquiry from the website</strong></p>
      <p><strong>Name:</strong> ${escapeHtml(name)}<br>
      <strong>Phone:</strong> ${escapeHtml(phone)}<br>
      <strong>Topic:</strong> ${escapeHtml(service)}</p>
      <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
    `,
    },
    env
  );
}
