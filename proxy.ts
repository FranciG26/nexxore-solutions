
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const ADMIN_USER_ID = "1a219541-3a0e-4f77-8345-711b56f900de";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  function redirectTo(pathname: string) {
    const redirectUrl = request.nextUrl.clone();

    redirectUrl.pathname = pathname;
    redirectUrl.search = "";

    const response = NextResponse.redirect(redirectUrl);

    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie);
    });

    return response;
  }

  const { data, error } = await supabase.auth.getClaims();

  const userId = error ? null : data?.claims?.sub;

  const isAdmin = userId === ADMIN_USER_ID;

  // PAGINA DE INICIO DE SESION ADMINISTRATIVA
  if (request.nextUrl.pathname === "/admin/login") {
    if (isAdmin) {
      return redirectTo("/admin");
    }

    if (userId) {
      return redirectTo("/client");
    }

    return supabaseResponse;
  }

  // USUARIO SIN SESION
  if (!userId) {
    return redirectTo("/admin/login");
  }

  // USUARIO SIN PERMISOS ADMINISTRATIVOS
  if (!isAdmin) {
    return redirectTo("/client");
  }

  // ADMINISTRADOR AUTORIZADO
  return supabaseResponse;
}

export const config = {
  matcher: ["/admin/:path*"],
};
