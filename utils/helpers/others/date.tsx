import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import type { TDateRangeKey } from '@/@types/pages/overview.types';

dayjs.extend(utc);
dayjs.extend(timezone);

const DAY = 24 * 60 * 60 * 1000;

// Day boundaries follow the site's timezone, not the browser's
export const getRange = (key: TDateRangeKey, tz: string) => {
  const now = dayjs().tz(tz);
  let start = now.startOf('day');
  if (key === 'yesterday') start = start.subtract(1, 'day');
  else if (key !== 'today') start = dayjs.tz(key, tz).startOf('day');

  // The current day only runs up to now; any other day runs to its end
  const end = start.isSame(now, 'day') ? now : start.endOf('day');
  const fromUtc = start.valueOf();
  const toUtc = end.valueOf();

  return {
    current: { fromUtc, toUtc },
    previous: { fromUtc: fromUtc - DAY, toUtc: toUtc - DAY },
  };
};

// Button label for the selected day
export const formatRangeLabel = (key: TDateRangeKey) => {
  if (key === 'today') return 'Today';
  if (key === 'yesterday') return 'Yesterday';
  return dayjs(key).format('DD MMM YYYY');
};

export const todayInput = (tz: string) => dayjs().tz(tz).format('YYYY-MM-DD');

export const formatHour =(utcMs: number, tz: string) => dayjs(utcMs).tz(tz).format('H:mm');

export const formatClock = (utcMs: number, tz: string) => dayjs(utcMs).tz(tz).format('hh:mm A');

export const formatStamp = (utcMs: number, tz: string) => {
  const d = dayjs(utcMs).tz(tz);
  return { date: d.format('MMMM DD YYYY'), time: d.format('HH:mm') };
};

export const formatDwell = (minutes: number) => {
  const total = Math.round(minutes * 60);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}min ${String(s).padStart(2, '0')}sec`;
};

// The table shows dwell as hh:mm
export const formatDwellClock = (minutes: number) => {
  const m = Math.round(minutes);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export const percentChange = (current: number, previous: number) => {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};
