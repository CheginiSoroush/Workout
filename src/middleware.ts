import { NextResponse, type NextRequest } from "next/server";

/**
 * Standalone-mode API guard.
 *
 * - If WORKOUT_TOKEN is set, every /api/* request must present it via the
 *   `x-workout-token` header, `Authorization: Bearer <token>`, or the
 *   `workout_token` cookie. Visiting `/?workout_token=<token>` once sets
 *   that cookie (httpOnly) and redirects to a clean URL, so the web UI
 *   keeps working without code changes.
 * - If WORKOUT_TOKEN is NOT set, the API only answers requests whose Host
 *   is loopback (localhost / 127.0.0.1 / [::1]). A standalone instance
 *   exposed on a public host without a token therefore refuses API access
 *   instead of serving/deleting workout data to anyone.
 *
 * The static GitHub Pages build has no API routes and does not use this.
 */

const COOKIE = "workout_token";

function constantTimeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  const len = Math.max(ab.length, bb.length);
  for (let i = 0; i < len; i++) {
    diff |= (ab[i % Math.max(ab.length, 1)] ?? 0) ^ (bb[i % Math.max(bb.length, 1)] ?? 0);
  }
  return diff === 0 && ab.length === bb.length;
}

function isLoopbackHost(host: string | null): boolean {
  if (!host) return false;
  const name = host.replace(/:\d+$/, "").toLowerCase();
  return name === "localhost" || name === "127.0.0.1" || name === "[::1]" || name === "::1";
}

export function middleware(req: NextRequest) {
  const token = process.env.WORKOUT_TOKEN;

  // One-time cookie bootstrap: /?workout_token=... -> cookie + clean URL.
  if (token && req.nextUrl.pathname === "/") {
    const supplied = req.nextUrl.searchParams.get("workout_token");
    if (supplied && constantTimeEqual(supplied, token)) {
      const url = req.nextUrl.clone();
      url.searchParams.delete("workout_token");
      const res = NextResponse.redirect(url);
      res.cookies.set(COOKIE, token, {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return res;
    }
    return NextResponse.next();
  }

  if (!req.nextUrl.pathname.startsWith("/api/")) return NextResponse.next();

  if (!token) {
    if (isLoopbackHost(req.headers.get("host"))) return NextResponse.next();
    return NextResponse.json(
      {
        error:
          "Workout API is locked: set WORKOUT_TOKEN on the server to expose it beyond localhost.",
      },
      { status: 403 },
    );
  }

  const headerToken =
    req.headers.get("x-workout-token") ??
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    req.cookies.get(COOKIE)?.value ??
    "";
  if (headerToken && constantTimeEqual(headerToken, token)) {
    return NextResponse.next();
  }
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export const config = {
  matcher: ["/", "/api/:path*"],
};
