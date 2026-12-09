import {
  jsonResponse,
  isSameOrigin,
  getClientIp,
  checkInquiryRateLimit,
} from "./_lib/security.mjs";
import { sendInquiryToOwner } from "./_lib/mailer.mjs";

// POST /api/inquiry — flower, bouquet, houseplant, and 2-in-1 gift card inquiries.
// Accepts application/x-www-form-urlencoded.
const MAX_LEN = { name: 120, phone: 40, service: 60, message: 2000 };

export default async (req, context) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }
  if (!isSameOrigin(req)) {
    return jsonResponse({ error: "Cross-origin requests are not allowed." }, 403);
  }

  const ip = getClientIp(req, context);
  const limit = checkInquiryRateLimit(ip);
  if (limit.blocked) {
    return jsonResponse(
      { error: "Too many requests. Please wait a few minutes and try again." },
      429,
      { "Retry-After": String(limit.retryAfterSec) }
    );
  }

  let form;
  try {
    form = await req.formData();
  } catch {
    return jsonResponse({ error: "Invalid form body." }, 400);
  }

  // Honeypot: bots fill the hidden field. Pretend success, send nothing.
  if (String(form.get("bot-field") || "").trim()) {
    return jsonResponse({ ok: true });
  }

  const field = (key) => String(form.get(key) || "").trim().slice(0, MAX_LEN[key]);
  const data = {
    name: field("name"),
    phone: field("phone"),
    service: field("service"),
    message: field("message"),
  };
  if (!data.name || !data.phone) {
    return jsonResponse({ error: "Name and phone are required." }, 400);
  }

  const env = context && context.env;
  const result = await sendInquiryToOwner(data, env);
  if (!result.sent) {
    console.error(JSON.stringify({ message: "Inquiry not delivered", reason: result.reason }));
    return jsonResponse(
      { error: "Inquiry email is not configured yet (RESEND_API_KEY / OWNER_BOOKING_EMAIL)." },
      503
    );
  }
  return jsonResponse({ ok: true });
};
