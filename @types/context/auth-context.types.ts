export type TAuthContext = {
  isAuthenticated: boolean;
  signIn: (token: string) => void;
  signOut: () => void;
};
