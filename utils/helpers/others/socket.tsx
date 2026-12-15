import type { TSeverity } from '@/@types/api/sites.types';
import type { TAlertItem } from '@/@types/pages/overview.types';
import type { TRaw } from '@/@types/helpers/socket.types';

// Narrows an unknown payload to a plain object, or null when it is anything else
const asRecord = (data: unknown): TRaw | null =>
  data && typeof data === 'object' ? (data as TRaw) : null;

// First non-empty string found under any of the given keys, since the server's field names vary
const pickString = (raw: TRaw, keys: string[]) => {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === 'string' && value) return value;
  }
  return undefined;
};

// First finite number found under any of the given keys
const pickNumber = (raw: TRaw, keys: string[]) => {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return undefined;
};

// Anything that is not high or medium is shown as low
const toSeverity = (value?: string): TSeverity => {
  const v = value?.toLowerCase();
  return v === 'high' || v === 'medium' ? v : 'low';
};

// Events arrive as an array with one payload; fields are read defensively in case the shape shifts
export const parseAlert = (data: unknown): (TAlertItem & { siteId?: string }) | null => {
  const raw = asRecord(Array.isArray(data) ? data[0] : data);
  if (!raw) return null;

  // direction is entry, exit, zone-entry or zone-exit
  const action = (pickString(raw, ['direction', 'action', 'type', 'event']) ?? 'entry').toLowerCase();
  const name = pickString(raw, ['personName', 'name', 'visitorName']) ?? 'Visitor';
  const at = pickNumber(raw, ['ts', 'timestamp', 'utc', 'entryUtc', 'time']) ?? Date.now();

  return {
    id: pickString(raw, ['eventId', 'id', 'alertId', '_id']) ?? `${at}-${Math.random().toString(36).slice(2, 8)}`,
    at,
    title: `${name} ${action.includes('exit') ? 'Exited' : 'Entered'}`,
    zone: pickString(raw, ['zoneName', 'zone', 'zoneId']) ?? 'Unknown zone',
    severity: toSeverity(pickString(raw, ['severity', 'level'])),
    siteId: pickString(raw, ['siteId', 'site']),
  };
};

// Reads the site occupancy count from a live_occupancy event; null when the payload has no usable number
export const parseLiveOccupancy = (data: unknown) => {
  if (typeof data === 'number') return { value: data };

  const raw = asRecord(Array.isArray(data) ? data[0] : data);
  if (!raw) return null;

  // siteOccupancy is the whole-site count; zoneOccupancy is just one zone
  const value = pickNumber(raw, ['siteOccupancy', 'occupancy', 'liveOccupancy', 'count', 'current', 'value', 'total']);
  if (value === undefined) return null;

  return { value, siteId: pickString(raw, ['siteId', 'site']) };
};
