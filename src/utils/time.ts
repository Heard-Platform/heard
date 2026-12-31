import moment from 'moment-timezone';

const FLYER_RESULTS_TIME_ZONE = 'America/New_York';
const FLYER_RESULTS_HOUR = 19;

/** Flyer results go out at 7 PM Eastern; votes after that make the next day's email. */
export function isAfterFlyerResultsTime(time: number = Date.now()): boolean {
  return moment.tz(time, FLYER_RESULTS_TIME_ZONE).hour() >= FLYER_RESULTS_HOUR;
}

export function timeAgoShort(timestamp: number): string {
  const result = getTimeRemaining(Date.now(), timestamp);
  if (!result) return 'just now';
  return result.formatted;
}

/** The viewer's own calendar date, YYYY-MM-DD, so "today" flips at their midnight. */
export function localDateString(time: number = Date.now()): string {
  return moment(time).format('YYYY-MM-DD');
}

export function formatWeekStart(weekStart: string): string {
  return moment.utc(weekStart).format('MMM D');
}

export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;
export const ONE_WEEK_MIN = 7 * 24 * 60;
export const ONE_SECOND_MS = 1000;
export const ONE_MINUTE_MS = 60 * 1000;
export const ONE_HOUR_MS = 60 * 60 * 1000;
export const ONE_DAY_MS = 24 * ONE_HOUR_MS;
export const ONE_WEEK_MS = 7 * ONE_DAY_MS;

export type TimeUrgency = 'low' | 'medium' | 'high' | 'critical';

export interface TimeRemaining {
  formatted: string;
  urgency: TimeUrgency;
}

export function getTimeRemaining(endTime: number, currentTime: number): TimeRemaining | null {
  const timeLeft = Math.max(0, endTime - currentTime);

  if (timeLeft === 0) {
    return null;
  }

  const duration = moment.duration(timeLeft);
  const days = Math.floor(duration.asDays());
  const hours = duration.hours();
  const minutes = duration.minutes();
  const seconds = duration.seconds();

  if (days > 0) {
    return { formatted: `${days}d`, urgency: 'low' };
  }

  if (hours > 0) {
    return { formatted: `${hours}h`, urgency: 'medium' };
  }

  if (minutes > 0) {
    return { formatted: `${minutes}m`, urgency: 'high' };
  }

  return { formatted: `${seconds}s`, urgency: 'critical' };
}

export function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
