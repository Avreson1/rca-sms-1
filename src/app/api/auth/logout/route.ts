import { NextResponse } from "next/server";
import { isCrossSiteMutation } from "@/lib/auth/origin";
import { SESSION_COOKIE } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (isCrossSiteMutation(request)) {
    return NextResponse.json({ success: false, error: "Cross-site request blocked." }, { status: 403 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
