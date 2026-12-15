// When a JWT expires, in milliseconds since the epoch; null if the token cannot be read
export const getTokenExpiry = (token?: string) => {
  if (!token) return null;

  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const { exp } = JSON.parse(json) as { exp?: number };

    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
};
