// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";

// const PUBLIC_PATHS = ["/career-unauth", "/login", "/signup", "/campaign"];

// const PROTECTED_PATHS = [
//   "/career",
//   "/matches",
//   "/profile",
//   "/updates",
//   "/chat",
// ];

// export async function middleware(req: NextRequest) {
//   const token = req.cookies.get("session")?.value;
//   const { pathname } = req.nextUrl;

//   const isProtected = PROTECTED_PATHS.some((path) => pathname.startsWith(path));
//   const isPublic = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

//   // Verify session is actually valid by calling your backend
//   let isValidSession = false;
//   if (token) {
//     try {
//       const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
//       const response = await fetch(`${apiUrl}/api/auth/verify`, {
//         method: "GET",
//         headers: {
//           Cookie: `session=${token}`,
//         },
//         credentials: "include",
//       });
//       isValidSession = response.ok;
//     } catch (error) {
//       isValidSession = false;
//     }
//   }

//   // 1️⃣ Protected route but no valid session → redirect to career-unauth
//   if (isProtected && !isValidSession) {
//     return NextResponse.redirect(new URL("/career-unauth", req.url));
//   }

//   // 2️⃣ Public route but already logged in → redirect to career
//   if (isPublic && isValidSession) {
//     return NextResponse.redirect(new URL("/career", req.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     "/career-unauth",
//     "/login",
//     "/signup",
//     "/campaign",
//     "/career",
//     "/matches",
//     "/profile",
//     "/updates",
//     "/chat",
//   ],
// };

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/career-unauth",
  "/login",
  "/signup",
  "/auth",
  "/campaign",
];
const PROTECTED_PATHS = [
  "/career",
  "/matches",
  "/profile",
  "/updates",
  "/chat",
  "/video-resume",
  "/legacy-video-resume",
];

// Single source of truth for auth: client fetchCurrentUser() only.
// Middleware uses cookie presence only (no GET /auth/me) to avoid duplicate hits.
export async function middleware(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const { pathname } = req.nextUrl;

  const isProtected = PROTECTED_PATHS.some((path) => pathname.startsWith(path));

  // Cookie presence only; client validates session and onboarding via fetchCurrentUser()
  const hasSessionCookie = !!token;

  // 1️⃣ Protected path + no session cookie → send to career-unauth
  if (isProtected && !hasSessionCookie) {
    return NextResponse.redirect(new URL("/career-unauth", req.url));
  }

  // 2️⃣ Otherwise allow through; client handles redirects (e.g. /career vs career-unauth by onboarding)
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/career-unauth/:path*",
    "/login/:path*",
    "/signup/:path*",
    "/auth/:path*",
    "/campaign/:path*",
    "/career/:path*",
    "/matches/:path*",
    "/profile/:path*",
    "/updates/:path*",
    "/chat/:path*",
    "/onboarding/:path*",
    "/video-resume/:path*",
    "/legacy-video-resume/:path*",
  ],
};
