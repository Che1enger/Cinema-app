import assert from 'node:assert/strict';
import test from 'node:test';
import { FILMS } from '../src/data/films.ts';
import { DAYS_AHEAD, ROWS, TOTAL_SEATS, bestSeats, hasStarted, parseSeat, playbillDays, priceOf, ranges, seatsIn, sessionById, sessionsOf, takenSeats } from '../src/data/schedule.ts';
import { SNACKS, cartTotal } from '../src/data/snacks.ts';
import { code39 } from '../src/lib/code39.ts';
import { addDays, cinemaNow, toMinutes } from '../src/lib/time.ts';

const DAY = '2026-12-29'; // вторник

test('the schedule is the same every time and can be found by id', () => {
    for (const film of FILMS) {
        const sessions = sessionsOf(film, DAY);
        assert.ok(sessions.length >= 5);
        assert.deepEqual(sessions, sessionsOf(film, DAY));
        for (const session of sessions) assert.deepEqual(sessionById(session.id), session);
    }
});

test('wrong session ids are not found', () => {
    for (const id of [undefined, '', 'john-wick-4', 'john-wick-4_2026-99-99_900', 'nope_2026-12-29_900', `john-wick-4_${DAY}_901`]) assert.equal(sessionById(id), undefined);
});

test('two films never share a screen, and a film ends before the next one starts', () => {
    for (let i = 0; i < DAYS_AHEAD; i++) {
        const busy = new Map<string, [number, number][]>();
        for (const film of FILMS) {
            for (const { cinema, screen, time } of sessionsOf(film, addDays(DAY, i))) {
                const key = `${cinema} ${screen}`;
                const [from, to] = [toMinutes(time), toMinutes(time) + film.minutes];
                for (const [a, b] of busy.get(key) ?? []) assert.ok(to <= a || from >= b, `${key} at ${time}`);
                busy.set(key, [...(busy.get(key) ?? []), [from, to]]);
            }
        }
    }
});

test('taken seats exist in the hall and leave room', () => {
    for (const film of FILMS) {
        for (const session of sessionsOf(film, DAY)) {
            const taken = takenSeats(session);
            assert.ok(taken.size > 0 && taken.size < TOTAL_SEATS * 0.85);
            for (const id of taken) {
                const [row, seat] = parseSeat(id);
                assert.ok(row >= 1 && row <= ROWS && seat >= 1 && seat <= seatsIn(row));
            }
        }
    }
});

test('prices follow the offers', () => {
    assert.equal(priceOf({ day: DAY, time: '9:00' }), 3);
    assert.equal(priceOf({ day: DAY, time: '19:00' }, true), 10);
    assert.equal(priceOf({ day: '2026-12-30', time: '11:25' }), 4);
    assert.equal(priceOf({ day: '2026-12-30', time: '12:00' }), 5);
});

test('time is counted in Tallinn', () => {
    assert.deepEqual(cinemaNow(new Date('2026-12-27T23:30:00Z')), { day: '2026-12-28', minutes: 90 });
    assert.equal(playbillDays({ day: DAY, minutes: 600 })[0], DAY);
    assert.equal(playbillDays({ day: '2026-12-31', minutes: 21 * 60 })[0], '2027-01-01');
    assert.equal(hasStarted({ day: DAY, time: '9:00' }, { day: DAY, minutes: 540 }), true);
    assert.equal(hasStarted({ day: DAY, time: '9:00' }, { day: DAY, minutes: 539 }), false);
});

test('popcorn with cola is one euro cheaper', () => {
    assert.deepEqual(cartTotal({ 'popcorn/M': 2, 'cola/S': 1, 'donut/': 1 }), { sum: 12, discount: 1, total: 11, items: 4 });
    assert.deepEqual(cartTotal({ 'unknown/X': 3 }), { sum: 0, discount: 0, total: 0, items: 0 });
});

test('the barcode has five bars per sign', () => {
    const { bars, width } = code39('T-7K2');
    assert.equal(bars.length, 7 * 5);
    assert.equal(width, 7 * 16 - 1);
});

test('the best seats are together, free and close to the middle', () => {
    assert.deepEqual(bestSeats(() => false, 2), ['5-11', '5-12']);
    assert.deepEqual(bestSeats(id => id.startsWith('5-'), 1), ['4-11']);
    assert.deepEqual(bestSeats(() => true, 1), []);
    assert.deepEqual(bestSeats(id => Number(id.split('-')[1]) % 3 === 0, 3), []);
});

test('seat numbers are written as ranges', () => {
    assert.equal(ranges([6, 4, 5, 9]), '4–6, 9');
    assert.equal(ranges([12]), '12');
    assert.equal(ranges([]), '');
});

test('snacks stand four in a row, and a row never mixes cards with and without sizes', () => {
    assert.equal(SNACKS.length % 4, 0);
    for (let i = 0; i < SNACKS.length; i += 4) {
        const row = SNACKS.slice(i, i + 4).map(snack => snack.sizes.length > 1);
        assert.equal(new Set(row).size, 1);
    }
});
