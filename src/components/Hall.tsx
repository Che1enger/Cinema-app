import { memo, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { ROWS, ROW_SEATS, isVip, parseSeat, seatId, seatsIn } from '../data/schedule.ts';
import type { SeatId } from '../data/schedule.ts';

export type SeatState = 'taken' | 'chosen' | 'own';

const STEPS: Record<string, [row: number, side: number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
const CELL = 6; // шаг кресла на мини-карте
const rows = Array.from({ length: ROWS }, (_, i) => i + 1);
const seats = (row: number) => Array.from({ length: seatsIn(row) }, (_, i) => i + 1);

/** Весь зал на ладони: рамка показывает, какая часть сейчас на экране. Касание переносит туда. */
const HallMap = memo(function HallMap({ states, onJump }: { states: Map<SeatId, SeatState>; onJump: (place: number) => void }) {
    const jump = (event: PointerEvent) => {
        const box = event.currentTarget.getBoundingClientRect();
        onJump((event.clientX - box.left) / box.width);
    };
    return (
        <div
            className="hall-map"
            aria-hidden="true"
            onPointerDown={event => {
                event.currentTarget.setPointerCapture(event.pointerId);
                jump(event);
            }}
            onPointerMove={event => event.buttons && jump(event)}
        >
            <svg viewBox={`0 0 ${ROW_SEATS * CELL - 1} ${ROWS * CELL - 1}`}>
                {rows.flatMap(row =>
                    seats(row).map(seat => {
                        const width = (ROW_SEATS / seatsIn(row)) * CELL;
                        const id = seatId(row, seat);
                        return <rect key={id} className={`${isVip(row) ? 'is-vip' : ''} is-${states.get(id) ?? 'free'}`} x={(seat - 1) * width} y={(row - 1) * CELL} width={width - 1} height={CELL - 1} rx="1" />;
                    }),
                )}
            </svg>
            <i />
        </div>
    );
});

interface Props {
    states: Map<SeatId, SeatState>;
    prices: { regular: number; vip: number };
    /** Место, к которому надо подвинуть зал. */
    target: SeatId | null;
    onToggle: (seat: SeatId) => void;
    /** Место, вид с которого показывает экран. */
    onLook: (seat: SeatId | null) => void;
    hint: string;
}

/**
 * Зал. На телефоне он шире экрана и едет за пальцем, а вид с середины сразу появляется на экране зала.
 * С клавиатуры по нему ходят стрелками: Tab ведёт сразу к нужному месту, а не через все 176.
 */
export const Hall = memo(function Hall({ states, prices, target, onToggle, onLook, hint }: Props) {
    const box = useRef<HTMLDivElement>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const swiped = useRef(false);
    const [current, setCurrent] = useState<SeatId>(seatId(5, 11));

    const showWindow = () => {
        const { scrollLeft, scrollWidth, clientWidth } = scroller.current!;
        box.current!.style.setProperty('--from', String(scrollLeft / scrollWidth));
        box.current!.style.setProperty('--window', String(clientWidth / scrollWidth));
        const spare = scrollWidth - clientWidth;
        if (swiped.current && spare > 0) onLook(seatId(5, 1 + Math.round((scrollLeft / spare) * (ROW_SEATS - 1))));
    };
    const scrollTo = (place: number, behavior: ScrollBehavior) => {
        const { scrollWidth, clientWidth } = scroller.current!;
        scroller.current!.scrollTo({ left: place * scrollWidth - clientWidth / 2, behavior });
    };

    // Начинаем с середины: там лучшие места.
    useEffect(() => {
        scrollTo(0.5, 'instant');
        const observer = new ResizeObserver(showWindow);
        observer.observe(scroller.current!);
        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        if (!target) return;
        const [row, seat] = parseSeat(target);
        swiped.current = false;
        scrollTo((seat - 0.5) / seatsIn(row), 'smooth');
    }, [target]);

    const move = (event: KeyboardEvent) => {
        const step = STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        const [row, seat] = parseSeat(current);
        const nextRow = Math.min(ROWS, Math.max(1, row + step[0]));
        // Диван вдвое шире кресла: при переходе между ними остаёмся на той же линии.
        const same = seatsIn(nextRow) === seatsIn(row) ? seat : Math.floor(((seat - 0.5) / seatsIn(row)) * seatsIn(nextRow)) + 1;
        const next = seatId(nextRow, Math.min(seatsIn(nextRow), Math.max(1, same + step[1])));
        setCurrent(next);
        scroller.current!.querySelector<HTMLElement>(`[data-seat="${next}"]`)!.focus();
    };

    return (
        <div ref={box} className="hall-box">
            <div className="hall-box__head">
                <p>{hint}</p>
                <HallMap
                    states={states}
                    onJump={place => {
                        swiped.current = true;
                        scrollTo(place, 'instant');
                    }}
                />
            </div>
            <div ref={scroller} className="hall-scroll" onScroll={showWindow} onTouchMove={() => (swiped.current = true)}>
                <div className="hall" role="group" aria-label="Seats" onKeyDown={move} onPointerLeave={event => event.pointerType === 'mouse' && onLook(null)}>
                    {rows.map(row => (
                        <div key={row} className={isVip(row) ? 'hall__row hall__row--vip' : 'hall__row'}>
                            <span aria-hidden="true">{row}</span>
                            {seats(row).map(seat => {
                                const id = seatId(row, seat);
                                const state = states.get(id);
                                const price = isVip(row) ? prices.vip : prices.regular;
                                const label = `Row ${row}, seat ${seat}, ${isVip(row) ? 'VIP, ' : ''}${state === 'taken' ? 'taken' : state === 'own' ? 'your ticket' : `${price}€`}`;
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        data-seat={id}
                                        className={`key seat ${isVip(row) ? 'key--vip' : ''} ${state ? `is-${state}` : ''}`}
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
                                    />
                                );
                            })}
                            <span aria-hidden="true">{row}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
});
