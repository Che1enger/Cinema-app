/* Дни и часы считаются по Таллину: кинотеатр там, где бы ни был зритель. */

const ZONE = 'Europe/Tallinn';
const clock = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' });

/** День как «2026-12-28». Строка не зависит от часового пояса браузера. */
export type Day = string;

/** Сейчас в кинотеатре: день и минуты от полуночи. */
export function cinemaNow(date = new Date()): { day: Day; minutes: number } {
    const parts = Object.fromEntries(clock.formatToParts(date).map(({ type, value }) => [type, value]));
    return { day: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

const utc = (day: Day) => new Date(`${day}T00:00:00Z`);
const format = (options: Intl.DateTimeFormatOptions) => {
    const formatter = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });
    return (day: Day) => formatter.format(utc(day));
};

export const weekday = format({ weekday: 'short' });
export const weekdayLong = format({ weekday: 'long' });
export const dayMonth = format({ day: 'numeric', month: 'short' });
export const ticketDate = format({ day: 'numeric', month: 'numeric', year: '2-digit' });
export const isTuesday = (day: Day) => utc(day).getUTCDay() === 2;

export function addDays(day: Day, count: number): Day {
    const date = utc(day);
    date.setUTCDate(date.getUTCDate() + count);
    return date.toISOString().slice(0, 10);
}

export const duration = (minutes: number) => `${Math.floor(minutes / 60)}h ${minutes % 60}min`;
