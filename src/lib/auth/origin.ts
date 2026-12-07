/**
 * CSRF brake for cookie-authenticated requests. Browsers attach an Origin
 * header to every cross-site POST/PUT/PATCH/DELETE, so a mismatch with the host
 * the request was sent to means another site is driving the user's browser.
 * Requests without an Origin (server-to-server, curl) carry no ambient cookie
 * risk and are let through; the session check still applies to them.
 */
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function isCrossSiteMutation(request: Request): boolean {
  if (SAFE_METHODS.has(request.method.toUpperCase())) return false;
  const origin = request.headers.get("origin");
  if (!origin) return false;

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return true;
  }

  // Render terminates TLS in front of the app, so the public host arrives in
  // x-forwarded-host; fall back to Host for direct and local requests.
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host") || new URL(request.url).host;
  return originHost.toLowerCase() !== host.toLowerCase();
}
