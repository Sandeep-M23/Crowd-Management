declare module '*.css';

type TChildren = {
  children: React.ReactNode;
};

// Passed to the API functions so a request can be cancelled
type TCallOptions = {
  signal?: AbortSignal;
};
