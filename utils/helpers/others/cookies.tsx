import Cookies from 'js-cookie';
import { PATH } from '@/utils/constants/others/paths';

// Clears the session cookies and, by default, sends the user to the login page
export const clearCookies = (path: string = PATH.LOGIN, shouldRedirect: boolean = true) => {
  Object.keys(Cookies.get()).forEach((name) => Cookies.remove(name));

  if (shouldRedirect && typeof window !== 'undefined') {
    window.location.assign(path);
  }
};
