export type TUseSocket = {
  enabled: boolean;
  onAlert: (data: unknown) => void;
  onLiveOccupancy: (data: unknown) => void;
};
