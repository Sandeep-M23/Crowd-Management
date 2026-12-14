import type { TSeverity } from '@/@types/api/sites.types';
import type { TAlertItem } from '@/@types/pages/overview.types';

type TRaw = Record<string, unknown>;

const asRecord = (data: unknown): TRaw | null =>
  data && typeof data === 'object' ? (data as TRaw) : null;

const pickString = (raw: TRaw, keys: string[]) => {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === 'string' && value) return value;
  }
  return undefined;
};

const pickNumber = (raw: TRaw, keys: string[]) => {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return undefined;
};

const toSeverity = (value?: string): TSeverity => {
  const v = value?.toLowerCase();
  return v === 'high' || v === 'medium' ? v : 'low';
};

// The socket payload is undocumented, so every field is read defensively
export const parseAlert = (data: unknown): (TAlertItem & { siteId?: string }) | null => {
  const raw = asRecord(data);
  if (!raw) return null;

  const action = (pickString(raw, ['action', 'type', 'event']) ?? 'entry').toLowerCase();
  const name = pickString(raw, ['personName', 'name', 'visitorName']) ?? 'Visitor';
  const at = pickNumber(raw, ['timestamp', 'utc', 'ts', 'entryUtc', 'time']) ?? Date.now();

  return {
    id: pickString(raw, ['id', 'alertId', '_id']) ?? `${at}-${Math.random().toString(36).slice(2, 8)}`,
    at,
    title: `${name} ${action.includes('exit') ? 'Exited' : 'Entered'}`,
    zone: pickString(raw, ['zoneName', 'zone', 'zoneId']) ?? 'Unknown zone',
    severity: toSeverity(pickString(raw, ['severity', 'level'])),
    siteId: pickString(raw, ['siteId', 'site']),
  };
};

export const parseLiveOccupancy = (data: unknown) => {
  if (typeof data === 'number') return { value: data };

  const raw = asRecord(data);
  if (!raw) return null;

  const value = pickNumber(raw, ['occupancy', 'liveOccupancy', 'count', 'current', 'value', 'total']);
  if (value === undefined) return null;

  return { value, siteId: pickString(raw, ['siteId', 'site']) };
};
