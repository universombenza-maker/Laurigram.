import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      }
    }
  });
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (typeof userId === "string" &&
      !request.nextUrl.pathname.startsWith("/account-restricted") &&
      !request.nextUrl.pathname.startsWith("/auth/signout")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("account_status,suspended_until")
      .eq("id", userId)
      .maybeSingle();
    const suspendedNow = profile?.account_status === "suspended" &&
      !!profile.suspended_until &&
      new Date(profile.suspended_until).getTime() > Date.now();
    const blocked = profile?.account_status === "blocked";
    if (blocked || suspendedNow) {
      const restrictedUrl = request.nextUrl.clone();
      restrictedUrl.pathname = "/account-restricted";
      restrictedUrl.search = "";
      response = NextResponse.redirect(restrictedUrl);
    }
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};