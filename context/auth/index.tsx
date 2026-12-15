'use client';

import type { TAuthContext } from '@/@types/context/auth-context.types';
import { COOKIES } from '@/utils/constants/others/cookies';
import { PATH } from '@/utils/constants/others/paths';
import { useQueryClient } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const AuthContext = createContext<TAuthContext | null>(null);

export const AuthProvider = ({ children }: TChildren) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isAuthenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    setAuthenticated(Boolean(Cookies.get(COOKIES.AUTH_TOKEN)));
  }, []);

  const signIn = useCallback(
    (token: string) => {
      // Save the login token in a cookie; secure only over https so it still works on local http
      Cookies.set(COOKIES.AUTH_TOKEN, token, {
        // Keep the user signed in for this many days
        expires: 1 / 24,
        // Never send the cookie on requests from other sites
        sameSite: 'strict',
        secure: window.location.protocol === 'https:',
      });

      // Mark the user as signed in in context
      setAuthenticated(true);

      // Go to the dashboard without keeping the login page in history
      router.replace(PATH.OVERVIEW);
    },
    [router],
  );

  const signOut = useCallback(() => {
    // Remove the saved login token and selected site
    Cookies.remove(COOKIES.AUTH_TOKEN);
    Cookies.remove(COOKIES.SITE_ID);

    // Drop all cached API data so the next user never sees it
    queryClient.clear();

    // Mark the user as signed out in context
    setAuthenticated(false);

    // Go to the login page without keeping this page in history
    router.replace(PATH.LOGIN);
  }, [router, queryClient]);

  const value = useMemo(
    () => ({ isAuthenticated, signIn, signOut }),
    [isAuthenticated, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
