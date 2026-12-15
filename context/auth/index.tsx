'use client';

import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import type { TAuthContext } from '@/@types/context/auth-context.types';
import { COOKIES } from '@/utils/constants/others/cookies';
import { PATH } from '@/utils/constants/others/paths';

const AuthContext = createContext<TAuthContext | null>(null);

// The API issues roughly one hour tokens
const TOKEN_DAYS = 1 / 24;

export const AuthProvider = ({ children }: TChildren) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isAuthenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    setAuthenticated(Boolean(Cookies.get(COOKIES.AUTH_TOKEN)));
  }, []);

  const signIn = useCallback(
    (token: string) => {
      // Secure only over https so the cookie still works on local http
      Cookies.set(COOKIES.AUTH_TOKEN, token, {
        expires: TOKEN_DAYS,
        sameSite: 'strict',
        secure: window.location.protocol === 'https:',
      });
      setAuthenticated(true);
      router.replace(PATH.OVERVIEW);
    },
    [router],
  );

  const signOut = useCallback(() => {
    Cookies.remove(COOKIES.AUTH_TOKEN);
    Cookies.remove(COOKIES.SITE_ID);
    // Cached data belongs to the signed-in user, so none of it may outlive the session
    queryClient.clear();
    setAuthenticated(false);
    router.replace(PATH.LOGIN);
  }, [router, queryClient]);

  const value = useMemo(() => ({ isAuthenticated, signIn, signOut }), [isAuthenticated, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
