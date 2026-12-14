export type TEntryRecord = {
  personId: string;
  personName: string;
  zoneId?: string;
  zoneName?: string;
  severity?: string;
  // Not in the Swagger contract; shown when the backend starts returning it
  gender?: string;
  entryUtc: number;
  entryLocal?: string;
  exitUtc: number | null;
  exitLocal?: string | null;
  dwellMinutes: number | null;
};
