// Cloudflare Worker entry point.
// Static files (HTML/CSS/JS/images/data) are served by Workers Static Assets.
// Only /api/* reaches this code (see "run_worker_first" in wrangler.jsonc).
import auth from "./api/auth.mjs";
import publish from "./api/publish.mjs";
import inquiry from "./api/inquiry.mjs";

const ROUTES = {
  "/api/auth": auth,
  "/api/publish": publish,
  "/api/inquiry": inquiry,
};

// Same security headers as _headers for static assets, plus no-store for API responses.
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
      if (pathname === "/nails.html") {
        return Response.redirect(new URL("/nails/" + url.search, url.origin), 301);
      }
      if (pathname.startsWith("/api/")) {
        return withHeaders(Response.json({ error: "Not found" }, { status: 404 }));
      }
      return env.ASSETS.fetch(request);
    }

    const context = {
      ip: request.headers.get("cf-connecting-ip") || "",
      env,
    };

    try {
      return withHeaders(await handler(request, context));
    } catch (err) {
      console.error(
        JSON.stringify({
          message: "Unhandled API error",
          pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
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
