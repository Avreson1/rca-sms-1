import { NextResponse } from "next/server";
import { isCrossSiteMutation } from "@/lib/auth/origin";
import { cookies } from "next/headers";
import { isAppAccountSessionCurrent } from "@/lib/auth/revocation";
import {
  createSessionToken,
  getSessionSecret,
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

// Activity heartbeat. The proxy matcher skips api/auth, so this route verifies
// the cookie itself and, while it is still valid, reissues it with a fresh
// five-minute exp. Once the token has expired this returns 401 and the browser
// is sent back to the sign-in door.
export async function POST(request: Request) {
  if (isCrossSiteMutation(request)) {
    return NextResponse.json({ success: false, error: "Cross-site request blocked." }, { status: 403 });
  }

  const secret = getSessionSecret();
  if (!secret) return NextResponse.json({ success: false }, { status: 401 });

  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value, secret);
  if (!session) {
    return NextResponse.json({ success: false, error: "Session expired." }, { status: 401 });
  }

  // api/auth is outside the proxy matcher, so repeat its revocation check here:
  // a suspended or reset account must not be able to keep refreshing a stale cookie.
  if (session.epoch && !(await isAppAccountSessionCurrent(session.username, session.epoch))) {
    return NextResponse.json({ success: false, error: "Session is no longer valid." }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, await createSessionToken(session, secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Session cookie: no max-age, so closing the browser ends it regardless of
    // how recently it was touched.
  });
  return response;
}