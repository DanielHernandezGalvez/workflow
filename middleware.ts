import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Rutas públicas
  const publicRoutes = ["/auth/login", "/auth/register", "/"];

  // Rutas protegidas
  const protectedRoutes = ["/dashboard"];

  const session = await auth.api.getSession({ headers: request.headers });

  // Si está en ruta protegida sin sesión, redirige a login
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!session) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  // Si está en ruta de auth con sesión, redirige a dashboard
  if (["/auth/login", "/auth/register"].includes(pathname)) {
    if (session) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
