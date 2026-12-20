import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Base64URL-safe JSON Web Token Decoder (Compatible with Next.js Edge and V8 Runtimes)
function decodeJwt(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const parsed = JSON.parse(jsonPayload);
    if (parsed?.exp && parsed.exp * 1000 < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function proxy(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const session = token ? decodeJwt(token) : null;
  const { pathname } = req.nextUrl;

  // Always allow static public assets, API routes, & files with extensions
  if (
    pathname.startsWith("/images") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/chat") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Define public marketplace and informational routes
  const isLoginPage = pathname === "/login";
  const isRegisterPage = pathname === "/register";
  const isForgotPasswordPage = pathname.startsWith("/forgot-password");
  const isResetPasswordPage = pathname.startsWith("/reset-password");
  const isLandingPage = pathname === "/";
  const isGuestScannerPage = pathname.startsWith("/guest");
  const isRsvpPage = pathname.startsWith("/rsvp");
  const isEventsPage = pathname.startsWith("/events");
  const isServicesPage = pathname.startsWith("/services");
  const isFoodPage = pathname.startsWith("/food");
  const isPackagesPage = pathname.startsWith("/packages");
  const isBlogPage = pathname.startsWith("/blog");
  const isDynamicCmsPage = pathname.startsWith("/pages");
  const isPaymentPage = pathname.startsWith("/payment");
  const isPrivacyPage = pathname.startsWith("/privacy");
  const isTermsPage = pathname.startsWith("/terms");
  const isCookiesPage = pathname.startsWith("/cookies");
  const aboutPage = pathname.startsWith("/about");
  const contactPage = pathname.startsWith("/contact");
  const guidePage = pathname.startsWith("/guide");

  const isPublicRoute =
    isLoginPage ||
    isRegisterPage ||
    isForgotPasswordPage ||
    isResetPasswordPage ||
    isLandingPage ||
    isGuestScannerPage ||
    isRsvpPage ||
    isEventsPage ||
    isServicesPage ||
    isFoodPage ||
    isPackagesPage ||
    isBlogPage ||
    isDynamicCmsPage ||
    isPaymentPage ||
    isPrivacyPage ||
    isTermsPage ||
    isCookiesPage ||
    aboutPage ||
    contactPage ||
    guidePage;

  // If trying to access private page without a valid non-expired session
  if (!session && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // If logged in with a valid session and attempting to visit Auth pages (login, register)
  if (session && (isLoginPage || isRegisterPage)) {
    const target =
      session.role === "SUPER_ADMIN" || session.role === "ADMIN"
        ? "/admin"
        : "/";
    return NextResponse.redirect(new URL(target, req.url));
  }

  // Admin & Super Admin Route Protection: Only allow access if role in token is ADMIN or SUPER_ADMIN
  if (pathname.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

// Config matcher to intercept all pages except assets, static files, and standard next components
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|images|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|webm)$).*)",
  ],
};

export default proxy;
