export type TEntryRecord = {
  personId: string;
  personName: string;
  zoneId?: string;
  zoneName?: string;
  severity?: string;
  // Returned by the API but missing from the Swagger contract
  gender?: string;
  entryUtc: number;
  entryLocal?: string;
  exitUtc: number | null;
  exitLocal?: string | null;
  dwellMinutes: number | null;
};
