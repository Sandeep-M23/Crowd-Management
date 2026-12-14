export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://hiring-dev.internal.kloudspot.com/api';

export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ?? 'https://hiring-dev.internal.kloudspot.com';

// Staging analytics are empty until the simulation runs, so the UI can run on generated data
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export const PAGE_SIZE = 11;
export const REFRESH_MS = 60_000;
