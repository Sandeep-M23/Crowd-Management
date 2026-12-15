import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import type { TDateRangeKey } from '@/@types/pages/overview.types';
import { DATE_FORMAT } from '@/utils/constants/others/date';

dayjs.extend(utc);
dayjs.extend(timezone);

// Day boundaries follow the site's timezone, not the browser's
export const todayDate = (tz: string) => dayjs().tz(tz).format(DATE_FORMAT);

// Turns 'today', 'yesterday' or a picked day into a plain YYYY-MM-DD, which makes a stable cache key
export const resolveDate = (key: TDateRangeKey, tz: string) => {
  if (key === 'today') return todayDate(tz);
  if (key === 'yesterday') return dayjs.tz(todayDate(tz), tz).subtract(1, 'day').format(DATE_FORMAT);
  return key;
};

// Moves a YYYY-MM-DD day forward or back by whole days, e.g. -1 for the day before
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

// Hour label for chart axes in the site's timezone, e.g. 9:00
export const formatHour = (utcMs: number, tz: string) => dayjs(utcMs).tz(tz).format('H:mm');

// Time of day for the entries table in the site's timezone, e.g. 02:51 PM
export const formatClock = (utcMs: number, tz: string) => dayjs(utcMs).tz(tz).format('hh:mm A');

// Date and time for an alert card, split so the time can be styled separately
export const formatStamp = (utcMs: number, tz: string) => {
  const d = dayjs(utcMs).tz(tz);
  return { date: d.format('MMMM DD YYYY'), time: d.format('HH:mm') };
};

// Average dwell time for the summary card, e.g. 20min 45sec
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

// Whole-number change from previous to current; a zero baseline counts as 100% growth, or 0% when both are zero
export const percentChange = (current: number, previous: number) => {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};
