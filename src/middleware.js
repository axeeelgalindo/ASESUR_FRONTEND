import { withAuth } from "next-auth/middleware";

import { NextResponse } from "next/server";

export default withAuth(function middleware(req) {
    const path = req.nextUrl.pathname;
    if ((path === "/tickets" || path.startsWith("/tickets/")) && !req.nextauth.token?.ticketAccess) {
        return NextResponse.redirect(new URL("/captaciones", req.url));
    }
    return NextResponse.next();
}, {
    pages: {
        signIn: "/login",
    },
});

export const config = {
    // Configura aquí todas las rutas privadas que requieran sesión activa.
    // Cualquier intento de acceder sin token válido redirigirá al "signIn" (/login).
    matcher: [
        "/tickets/:path*",
        "/",
        "/dashboard/:path*",
        "/captaciones/:path*",
        "/pre-siniestro/:path*",
        "/siniestros/:path*",
        "/usuarios/:path*",
        "/configuracion/:path*",
        "/historial/:path*",
        "/perfil/:path*"
    ],
};
