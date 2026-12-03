import {
  buildLogoutCookie,
  buildSessionCookie,
  checkRateLimit,
  clearFailedLogins,
  getClientIp,
  getEnv,
  getSessionCookie,
  getSigningSecret,
  isRequestHttps,
  isSameOrigin,
  jsonResponse,
  recordFailedLogin,
  signSession,
  verifyPassword,
  verifySession,
} from "./_lib/security.mjs";

export default async (req, context) => {
  const ownerPassword = getEnv("OWNER_PASSWORD");
  const signingSecret = getSigningSecret();
  const isHttps = isRequestHttps(req);

  if (req.method === "GET") {
    const token = getSessionCookie(req);
    const authenticated = Boolean(signingSecret) && verifySession(token, signingSecret);
    return jsonResponse({
      authenticated,
      configured: Boolean(ownerPassword),
    });
  }

  if (req.method === "DELETE") {
    return jsonResponse(
      { authenticated: false },
      200,
      { "Set-Cookie": buildLogoutCookie(isHttps) }
    );
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  if (!isSameOrigin(req)) {
    return jsonResponse({ error: "Cross-origin requests are not allowed." }, 403);
  }

  if (!ownerPassword || !signingSecret) {
    return jsonResponse(
      { error: "Owner password is not configured in Netlify Environment Variables yet." },
      503
    );
  }

  const ip = getClientIp(req, context);
  const limit = checkRateLimit(ip);
  if (limit.blocked) {
    return jsonResponse(
      { error: `Too many login attempts. Please wait ${Math.ceil(limit.retryAfterSec / 60)} minute(s) and try again.` },
      429,
      { "Retry-After": String(limit.retryAfterSec) }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const ok = verifyPassword(body && body.password, ownerPassword);
  if (!ok) {
    recordFailedLogin(ip);
    await new Promise((resolve) => setTimeout(resolve, 350));
    return jsonResponse({ error: "Incorrect password. Please try again." }, 401);
  }

  clearFailedLogins(ip);
  const token = signSession(signingSecret);
  return jsonResponse(
    { authenticated: true },
    200,
    { "Set-Cookie": buildSessionCookie(token, isHttps) }
  );
};

export const config = {
  path: "/api/auth",
};
