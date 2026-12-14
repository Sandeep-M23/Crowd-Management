export type TSeverity = 'high' | 'medium' | 'low';

export type TZone = {
  zoneId: string;
  name: string;
  securityLevel?: TSeverity;
};

export type TSite = {
  siteId: string;
  name: string;
  timezone: string;
  country?: string;
  city?: string;
  zones: TZone[];
};
