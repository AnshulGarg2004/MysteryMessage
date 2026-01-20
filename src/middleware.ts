import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
    const token = await getToken({ req: request });
    const url = request.nextUrl;

    // If user has token and tries to access auth pages, redirect to dashboard
    if (token && (url.pathname.startsWith('/sign-in') ||
        url.pathname.startsWith('/sign-up'))
    ) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // If user doesn't have token and tries to access dashboard, redirect to sign-in
    if (!token && url.pathname.startsWith('/dashboard')) {
        return NextResponse.redirect(new URL('/sign-in', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/sign-up',
        '/sign-in',
        '/',
        '/dashboard/:path*',
        '/verify/:path*'
    ],
}