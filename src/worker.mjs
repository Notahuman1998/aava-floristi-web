// Cloudflare Worker entry point.
// Static files (HTML/CSS/JS/images/data) are served by Workers Static Assets.
// Only /api/* reaches this code (see "run_worker_first" in wrangler.jsonc).
import auth from "./api/auth.mjs";
import publish from "./api/publish.mjs";
import availability from "./api/availability.mjs";
import book from "./api/book.mjs";
import cancelBooking from "./api/cancel-booking.mjs";
import adminBookings from "./api/admin-bookings.mjs";
import inquiry from "./api/inquiry.mjs";

const ROUTES = {
  "/api/auth": auth,
  "/api/publish": publish,
  "/api/availability": availability,
  "/api/book": book,
  "/api/cancel-booking": cancelBooking,
  "/api/admin-bookings": adminBookings,
  "/api/inquiry": inquiry,
};

// Same headers the static files get from _headers, plus no-store for the API.
const API_HEADERS = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cache-Control": "no-store",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    const handler = ROUTES[pathname];

    if (!handler) {
      if (pathname.startsWith("/api/")) {
        return withHeaders(Response.json({ error: "Not found" }, { status: 404 }));
      }
      return env.ASSETS.fetch(request);
    }

    // Handlers were written for Netlify's (req, context) signature; context.ip is all they use.
    const context = { ip: request.headers.get("cf-connecting-ip") || "" };
    try {
      return withHeaders(await handler(request, context));
    } catch (err) {
      console.error(`Unhandled error in ${pathname}:`, err && err.stack ? err.stack : err);
      return withHeaders(Response.json({ error: "Internal server error" }, { status: 500 }));
    }
  },
};

function withHeaders(response) {
  const res = new Response(response.body, response);
  for (const [key, value] of Object.entries(API_HEADERS)) {
    if (!res.headers.has(key) || key === "Cache-Control") res.headers.set(key, value);
  }
  return res;
}
