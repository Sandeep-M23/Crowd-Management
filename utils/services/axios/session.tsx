import { clearCookies } from '@/utils/helpers/others/cookies';

type TExpiredHandler = () => void;

let handler: TExpiredHandler | null = null;

// The auth provider registers how an expired session is handled; returns a function that removes it
export const setSessionExpiredHandler = (fn: TExpiredHandler) => {
  handler = fn;

  return () => {
    if (handler === fn) handler = null;
  };
};

// Called from outside React (the API client and the socket) when the server rejects the token
export const notifySessionExpired = () => {
  // Without a handler there is no app to show a message in, so fall back to a plain redirect
  if (handler) handler();
  else clearCookies();
};
