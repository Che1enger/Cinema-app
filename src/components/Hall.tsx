import { memo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ROWS, isVip, parseSeat, seatId, seatsIn } from '../data/schedule.ts';
import type { SeatId } from '../data/schedule.ts';

export type SeatState = 'taken' | 'chosen' | 'own';

const STEPS: Record<string, [row: number, side: number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

interface Props {
    states: Map<SeatId, SeatState>;
    prices: { regular: number; vip: number };
    onToggle: (seat: SeatId) => void;
    /** Место, вид с которого показывает экран. */
    onLook: (seat: SeatId | null) => void;
}

/** Зал. По нему ходят стрелками: Tab ведёт сразу к нужному месту, а не через все 176. */
export const Hall = memo(function Hall({ states, prices, onToggle, onLook }: Props) {
    const hall = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState<SeatId>(seatId(4, 11));

    const move = (event: KeyboardEvent) => {
        const step = STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        const [row, seat] = parseSeat(current);
        const nextRow = Math.min(ROWS, Math.max(1, row + step[0]));
        // Диван вдвое шире кресла: при переходе между ними остаёмся на той же линии.
        const place = (seat - 0.5) / seatsIn(row);
        const same = nextRow === row || seatsIn(nextRow) === seatsIn(row) ? seat : Math.floor(place * seatsIn(nextRow)) + 1;
        const next = seatId(nextRow, Math.min(seatsIn(nextRow), Math.max(1, same + step[1])));
        setCurrent(next);
        hall.current!.querySelector<HTMLElement>(`[data-seat="${next}"]`)!.focus();
    };

    return (
        <div ref={hall} className="hall" role="group" aria-label="Seats" onKeyDown={move} onPointerLeave={() => onLook(null)}>
            {Array.from({ length: ROWS }, (_, i) => i + 1).map(row => (
                <div key={row} className={isVip(row) ? 'hall__row hall__row--vip' : 'hall__row'}>
                    <span aria-hidden="true">{row}</span>
                    {Array.from({ length: seatsIn(row) }, (_, i) => {
                        const id = seatId(row, i + 1);
                        const state = states.get(id);
                        const price = isVip(row) ? prices.vip : prices.regular;
                        const label = `Row ${row}, seat ${i + 1}, ${isVip(row) ? 'VIP, ' : ''}${state === 'taken' ? 'taken' : state === 'own' ? 'your ticket' : `${price}€`}`;
                        return (
                            <button
                                key={id}
                                type="button"
                                data-seat={id}
                                className={state ? `seat is-${state}` : 'seat'}
                                aria-label={label}
                                aria-pressed={state === 'chosen'}
                                aria-disabled={state === 'taken' || state === 'own'}
                                tabIndex={id === current ? 0 : -1}
                                onClick={() => {
                                    setCurrent(id);
                                    onToggle(id);
                                }}
                                onPointerEnter={event => event.pointerType === 'mouse' && onLook(id)}
                                onFocus={() => {
                                    setCurrent(id);
                                    onLook(id);
                                }}
                                onBlur={() => onLook(null)}
                            />
                        );
                    })}
                    <span aria-hidden="true">{row}</span>
                </div>
            ))}
        </div>
    );
});
