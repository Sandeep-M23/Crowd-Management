import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import type { TDateRangeKey } from '@/@types/pages/overview.types';

dayjs.extend(utc);
dayjs.extend(timezone);

const DATE_FORMAT = 'YYYY-MM-DD';

// Day boundaries follow the site's timezone, not the browser's
export const todayDate = (tz: string) => dayjs().tz(tz).format(DATE_FORMAT);

// Turns 'today', 'yesterday' or a picked day into a plain YYYY-MM-DD, which makes a stable cache key
export const resolveDate = (key: TDateRangeKey, tz: string) => {
  if (key === 'today') return todayDate(tz);
  if (key === 'yesterday') return dayjs.tz(todayDate(tz), tz).subtract(1, 'day').format(DATE_FORMAT);
  return key;
};

export const shiftDate = (date: string, days: number) =>
  dayjs(date).add(days, 'day').format(DATE_FORMAT);

// A day still gets new data while it is today, or when it is the "same time yesterday" side of a comparison
export const isLiveDay = (date: string, tz: string, matchToday = false) =>
  matchToday || date === todayDate(tz);

// UTC window for one day. Today stops at now; with matchToday a past day stops at the same time of day
export const getDayWindow = (date: string, tz: string, matchToday = false) => {
  const start = dayjs.tz(date, tz).startOf('day');
  const now = dayjs().tz(tz);

  let end = start.endOf('day');
  if (start.isSame(now, 'day')) end = now;
  else if (matchToday) end = start.add(now.diff(now.startOf('day'), 'millisecond'), 'millisecond');

  return { fromUtc: start.valueOf(), toUtc: end.valueOf() };
};

// Button label for the selected day
export const formatRangeLabel = (key: TDateRangeKey) => {
  if (key === 'today') return 'Today';
  if (key === 'yesterday') return 'Yesterday';
  return dayjs(key).format('DD MMM YYYY');
};

export const formatHour = (utcMs: number, tz: string) => dayjs(utcMs).tz(tz).format('H:mm');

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
