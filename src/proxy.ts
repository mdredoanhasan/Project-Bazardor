export function proxy(request: Request): Response | undefined {
  const cookieNames = new Set(
    (request.headers.get("cookie") ?? "")
      .split(";")
      .map((cookie) => cookie.trim().split("=", 1)[0]),
  );
  const hasSessionCookie =
    cookieNames.has("better-auth.session_token") ||
    cookieNames.has("__Secure-better-auth.session_token");

  if (!hasSessionCookie) {
    const requestUrl = new URL(request.url);
    const signInUrl = new URL("/sign-in", requestUrl);
    signInUrl.searchParams.set("reason", "protected-route");
    signInUrl.searchParams.set(
      "callbackURL",
      `${requestUrl.pathname}${requestUrl.search}`,
    );
    return Response.redirect(signInUrl, 307);
  }

  return undefined;
}

export const config = {
  matcher: "/product/:path*",
};
