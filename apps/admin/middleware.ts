import { NextRequest, NextResponse } from "next/server";

export default function middleware(req: NextRequest) {
  const { url } = req;
  const token = req.cookies.get("session_token")?.value;
  const isAuthed = Boolean(token);

  if (isAuthed) return NextResponse.next();

  return NextResponse.redirect(new URL("/login", url));
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - auth
     * .*\\.[^/]+$ is a regex that matches anything with a file extension (e.g., .jpg, .png, .css, .woff2, .webmanifest, etc.).
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.[^/]+$|login|forgot-password|confirmation).*)",
  ],
};
