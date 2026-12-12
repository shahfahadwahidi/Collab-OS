import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });
  const { data: userData } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  const protectedArea = ["/dashboard", "/brand", "/creator", "/admin", "/onboarding"].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!protectedArea) return response;
  if (!userData.user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/onboarding" || pathname.startsWith("/onboarding/")) return response;

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_type")
    .eq("id", userData.user.id)
    .maybeSingle();
  const isAdmin = userData.user.app_metadata?.role === "admin";
  const destination = isAdmin
    ? "/admin"
    : profile?.account_type === "creator"
      ? "/creator"
      : profile?.account_type === "brand"
        ? "/brand"
        : "/onboarding";

  const roleMismatch =
    (pathname.startsWith("/admin") && !isAdmin) ||
    (pathname.startsWith("/brand") && destination !== "/brand") ||
    (pathname.startsWith("/creator") && destination !== "/creator") ||
    (pathname.startsWith("/dashboard") && destination !== "/brand");
  if (roleMismatch) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = destination;
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
