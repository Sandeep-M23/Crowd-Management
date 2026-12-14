import type {
  TDemographicsResponse,
  TDwellResponse,
  TEntriesPayload,
  TEntriesResponse,
  TFootfallResponse,
  TOccupancyResponse,
  TRangePayload,
} from '@/@types/api/analytics.types';
import type { TSite } from '@/@types/api/sites.types';
import type { TEntryRecord } from '@/@types/pages/entries.types';

const HOUR = 60 * 60 * 1000;

// Mirrors the shape of an axios response so callers can check result?.status === 200
export const mockResponse = <T,>(data: T) =>
  new Promise<{ status: number; data: T }>((resolve) =>
    setTimeout(() => resolve({ status: 200, data }), 250),
  );

export const MOCK_SITES: TSite[] = [
  {
    siteId: 'SITE-MOCK-001',
    name: 'Avenue Mall',
    timezone: 'Asia/Dubai',
    city: 'Dubai',
    country: 'UAE',
    zones: [
      { zoneId: 'Z-A', name: 'Zone A', securityLevel: 'high' },
      { zoneId: 'Z-B', name: 'Zone B', securityLevel: 'medium' },
    ],
  },
  {
    siteId: 'SITE-MOCK-002',
    name: 'Marina Walk',
    timezone: 'Asia/Dubai',
    city: 'Dubai',
    country: 'UAE',
    zones: [{ zoneId: 'Z-C', name: 'Zone C', securityLevel: 'low' }],
  },
];

// Deterministic wave so charts look the same on every refresh
const wave = (utc: number, base: number, amp: number, seed = 0) => {
  const h = utc / HOUR;
  return Math.round(base + amp * Math.sin(h / 2.6 + seed) + (amp / 3) * Math.sin(h * 1.7 + seed));
};

const hourStarts = ({ fromUtc, toUtc }: TRangePayload) => {
  const first = Math.floor(fromUtc / HOUR) * HOUR;
  const out: number[] = [];
  for (let t = first; t <= toUtc; t += HOUR) out.push(t);
  return out;
};

export const mockOccupancy = (p: TRangePayload): TOccupancyResponse => ({
  buckets: hourStarts(p).map((utc) => ({ utc, avg: Math.max(20, wave(utc, 150, 45)) })),
});

export const mockDemographics = (p: TRangePayload): TDemographicsResponse => ({
  buckets: hourStarts(p).map((utc) => ({
    utc,
    male: Math.max(10, wave(utc, 100, 30, 1)),
    female: Math.max(10, wave(utc, 80, 24, 2)),
  })),
});

export const mockFootfall = (p: TRangePayload): TFootfallResponse => ({
  footfall: Math.round(((p.toUtc - p.fromUtc) / HOUR) * 110 + 40),
});

export const mockDwell = (p: TRangePayload): TDwellResponse => ({
  avgDwellMinutes: 8.5 + ((p.fromUtc / HOUR) % 3) * 0.4,
  dwellRecords: 480,
});

const NAMES = [
  'Alice Johnson', 'Brian Smith', 'Catherine Lee', 'David Brown', 'Eva White',
  'Frank Green', 'Grace Taylor', 'Henry Wilson', 'Isabella Martinez', 'Jack Thompson',
  'Katherine Anderson', 'Liam Walker', 'Mia Clark', 'Noah Lewis', 'Olivia Hall',
];
const FEMALE = new Set(['Alice', 'Catherine', 'Eva', 'Grace', 'Isabella', 'Katherine', 'Mia', 'Olivia']);
const SEVERITY = ['high', 'medium', 'low', 'high'];
const TOTAL_MOCK_RECORDS = 52;

export const mockEntries = (p: TEntriesPayload): TEntriesResponse => {
  const base = Math.floor(p.toUtc / HOUR) * HOUR;
  const start = (p.pageNumber - 1) * p.pageSize;
  const records: TEntryRecord[] = [];

  for (let i = start; i < Math.min(start + p.pageSize, TOTAL_MOCK_RECORDS); i++) {
    const name = NAMES[i % NAMES.length];
    const entryUtc = base - i * 7 * 60 * 1000;
    const inside = i < 3;
    const dwell = 10 + ((i * 7) % 4) * 10;

    records.push({
      personId: `P-${1000 + i}`,
      personName: name,
      gender: FEMALE.has(name.split(' ')[0]) ? 'Female' : 'Male',
      zoneId: i % 2 ? 'Z-B' : 'Z-A',
      zoneName: i % 2 ? 'Zone B' : 'Zone A',
      severity: SEVERITY[i % SEVERITY.length],
      entryUtc,
      exitUtc: inside ? null : entryUtc + dwell * 60 * 1000,
      dwellMinutes: inside ? null : dwell,
    });
  }

  return {
    totalRecords: TOTAL_MOCK_RECORDS,
    totalPages: Math.ceil(TOTAL_MOCK_RECORDS / p.pageSize),
    pageNumber: p.pageNumber,
    pageSize: p.pageSize,
    records,
  };
};
