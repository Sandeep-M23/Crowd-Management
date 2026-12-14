import { NextResponse, type NextRequest } from 'next/server';
import { COOKIES } from '@/utils/constants/others/cookies';
import { PATH } from '@/utils/constants/others/paths';

// Protected pages need the auth cookie; signed-in users skip the login page
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = Boolean(request.cookies.get(COOKIES.AUTH_TOKEN)?.value);

  if (!hasToken && pathname !== PATH.LOGIN) {
    return NextResponse.redirect(new URL(PATH.LOGIN, request.url));
  }

  if (hasToken && (pathname === PATH.LOGIN || pathname === '/')) {
    return NextResponse.redirect(new URL(PATH.OVERVIEW, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
