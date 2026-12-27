import { seeded } from '../lib/random.ts';
import { addDays, cinemaNow, isTuesday, toMinutes } from '../lib/time.ts';
import type { Day } from '../lib/time.ts';
import { FILMS, filmById } from './films.ts';
import type { Film } from './films.ts';

export const CINEMAS = ['Ülemiste', 'Kristiine'] as const;
export type Cinema = (typeof CINEMAS)[number];

export const DAYS_AHEAD = 14;
const TIMES = ['9:00', '10:00', '11:25', '12:00', '12:45', '13:30', '15:00', '16:30', '17:00', '19:00', '19:30', '20:30'];

/* Зал: семь рядов кресел и два ряда диванов. */
export const REGULAR_ROWS = 7;
export const VIP_ROWS = 2;
export const ROW_SEATS = 22;
export const VIP_SEATS = 11;
export const ROWS = REGULAR_ROWS + VIP_ROWS;
export const isVip = (row: number) => row > REGULAR_ROWS;
export const seatsIn = (row: number) => (isVip(row) ? VIP_SEATS : ROW_SEATS);
export const TOTAL_SEATS = REGULAR_ROWS * ROW_SEATS + VIP_ROWS * VIP_SEATS;

/** Место как «ряд-место». */
export type SeatId = `${number}-${number}`;
export const seatId = (row: number, seat: number): SeatId => `${row}-${seat}`;
export const parseSeat = (id: SeatId) => id.split('-').map(Number) as [row: number, seat: number];

export interface Session {
    id: string;
    film: Film;
    day: Day;
    time: string;
    cinema: Cinema;
    screen: number;
    language: string;
    subtitles: string;
}

/** Сеансы фильма на день. У каждого фильма по два экрана в кинотеатре, поэтому показы не накладываются. */
export function sessionsOf(film: Film, day: Day): Session[] {
    const order = FILMS.indexOf(film);
    const random = seeded(`${film.id} ${day}`);
    return TIMES.flatMap((time, i) => {
        if (random() < 0.2) return [];
        const [language, subtitles] = film.versions[i % film.versions.length];
        const cinema = CINEMAS[i % 2];
        const screen = order + 1 + (i % 4 < 2 ? 0 : FILMS.length);
        return [{ id: `${film.id}_${day}_${time.replace(':', '')}`, film, day, time, cinema, screen, language, subtitles }];
    });
}

export function sessionById(id: string | undefined): Session | undefined {
    const [filmId, day] = (id ?? '').split('_');
    const film = filmById(filmId);
    if (!film || !/^\d{4}-\d{2}-\d{2}$/.test(day ?? '') || Number.isNaN(Date.parse(day))) return undefined;
    return sessionsOf(film, day).find(session => session.id === id);
}

export function hasStarted({ day, time }: Pick<Session, 'day' | 'time'>, now = cinemaNow()) {
    return day < now.day || (day === now.day && toMinutes(time) <= now.minutes);
}

/** Ближайшие дни показа. Поздно вечером первым стоит уже завтрашний. */
export function playbillDays(now = cinemaNow()): Day[] {
    const lastTime = toMinutes(TIMES.at(-1)!);
    const first = now.minutes >= lastTime ? addDays(now.day, 1) : now.day;
    return Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(first, i));
}

/** Занятые места: люди приходят парами и компаниями и любят середину зала. */
export function takenSeats(session: Session): Set<SeatId> {
    const random = seeded(session.id);
    const evening = toMinutes(session.time) >= 17 * 60;
    const goal = Math.round(TOTAL_SEATS * (0.12 + random() * (evening ? 0.6 : 0.4)));
    const taken = new Set<SeatId>();
    for (let tries = 0; taken.size < goal && tries < 2000; tries++) {
        const row = Math.min(ROWS, 1 + Math.floor(((random() + random() + 0.5) / 2.5) * ROWS));
        const count = seatsIn(row);
        const start = Math.round(((random() + random()) / 2) * (count - 1)) + 1;
        const group = isVip(row) ? 1 : 1 + Math.floor(random() * 4);
        for (let seat = start; seat < start + group && seat <= count; seat++) taken.add(seatId(row, seat));
    }
    return taken;
}

/** Лучшие свободные места рядом: ближе к середине пятого ряда. Пусто, если столько мест подряд нет. */
export function bestSeats(isBusy: (seat: SeatId) => boolean, count: number): SeatId[] {
    let best: SeatId[] = [];
    let bestScore = Infinity;
    for (let row = 1; row <= REGULAR_ROWS; row++) {
        for (let start = 1; start + count - 1 <= ROW_SEATS; start++) {
            const middle = start + (count - 1) / 2;
            const score = Math.abs(row - 5) * 2 + Math.abs(middle - (ROW_SEATS + 1) / 2);
            if (score >= bestScore) continue;
            const seats = Array.from({ length: count }, (_, i) => seatId(row, start + i));
            if (seats.some(isBusy)) continue;
            best = seats;
            bestScore = score;
        }
    }
    return best;
}

/** «4–6, 9» из номеров по порядку. */
export function ranges(numbers: number[]): string {
    const groups: [number, number][] = [];
    for (const number of [...numbers].sort((a, b) => a - b)) {
        const last = groups.at(-1);
        if (last && number === last[1] + 1) last[1] = number;
        else groups.push([number, number]);
    }
    return groups.map(([from, to]) => (from === to ? from : `${from}–${to}`)).join(', ');
}

export const PRICES = { regular: 5, vip: 10, tuesday: 3, morning: 4 };

export function priceOf(session: Pick<Session, 'day' | 'time'>, vip = false) {
    if (vip) return PRICES.vip;
    if (isTuesday(session.day)) return PRICES.tuesday;
    return toMinutes(session.time) < 12 * 60 ? PRICES.morning : PRICES.regular;
}
