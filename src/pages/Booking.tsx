import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Hall } from '../components/Hall.tsx';
import type { SeatState } from '../components/Hall.tsx';
import { Icon } from '../components/Icon.tsx';
import { Ticket } from '../components/Ticket.tsx';
import { FilmMedia } from '../components/Trailer.tsx';
import { ROWS, hasStarted, isVip, parseSeat, priceOf, seatsIn, sessionById, takenSeats } from '../data/schedule.ts';
import type { SeatId, Session } from '../data/schedule.ts';
import { buyTickets, useStore } from '../lib/store.ts';
import type { Ticket as Bought } from '../lib/store.ts';
import { dayMonth, weekdayLong } from '../lib/time.ts';
import { showToast } from '../lib/toast.ts';
import { NotFound } from './NotFound.tsx';

const MAX_SEATS = 6;
const TEAR_TIME = 1100;

function BookingForm({ session }: { session: Session }) {
    const { tickets } = useStore();
    const [chosen, setChosen] = useState<SeatId[]>([]);
    const [looking, setLooking] = useState<SeatId | null>(null);
    const [torn, setTorn] = useState<Bought | null>(null);
    const scroller = useRef<HTMLDivElement>(null);

    const states = useMemo(() => {
        const map = new Map<SeatId, SeatState>();
        for (const id of takenSeats(session)) map.set(id, 'taken');
        for (const id of chosen) map.set(id, 'chosen');
        for (const ticket of tickets) if (ticket.session === session.id) map.set(ticket.seat, 'own');
        return map;
    }, [session, chosen, tickets]);
    const prices = useMemo(() => ({ regular: priceOf(session), vip: priceOf(session, true) }), [session]);
    const priceFor = (id: SeatId) => (isVip(parseSeat(id)[0]) ? prices.vip : prices.regular);

    // На телефоне зал шире экрана: начинаем с середины, там лучшие места.
    useEffect(() => {
        const box = scroller.current!;
        box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
    }, []);

    const latest = useRef({ states, chosen });
    latest.current = { states, chosen };
    const toggle = useCallback((id: SeatId) => {
        const { states: now, chosen: seats } = latest.current;
        const state = now.get(id);
        if (state === 'taken') showToast('error', 'This seat is taken');
        else if (state === 'own') showToast('error', 'You already have a ticket for this seat');
        else if (state === 'chosen') setChosen(seats.filter(seat => seat !== id));
        else if (seats.length >= MAX_SEATS) showToast('error', `You can choose up to ${MAX_SEATS} seats`);
        else setChosen([...seats, id]);
    }, []);

    const buy = () => {
        if (!chosen.length) {
            showToast('error', 'Choose a seat first');
            return;
        }
        if (hasStarted(session)) {
            showToast('error', 'This session has already started');
            return;
        }
        const bought = buyTickets(session.id, chosen.map(seat => ({ seat, price: priceFor(seat) })));
        showToast('success', bought.length > 1 ? `${bought.length} tickets purchased!` : 'Ticket purchased!');
        setTorn(bought.at(-1)!);
        setChosen([]);
        setTimeout(() => setTorn(null), TEAR_TIME);
    };

    const view = looking ?? chosen.at(-1) ?? null;
    const [viewRow, viewSeat] = view ? parseSeat(view) : [4, 11.5];
    const side = view ? (viewSeat - 0.5) / seatsIn(viewRow) - 0.5 : 0;
    const shown = torn?.seat ?? chosen.at(-1);
    const [row, seat] = shown ? parseSeat(shown) : [];
    const total = chosen.reduce((sum, id) => sum + priceFor(id), 0);
    const own = tickets.some(ticket => ticket.session === session.id);

    return (
        <div className="page booking" style={{ '--glow': session.film.glow }}>
            <title>{`${session.film.title}, ${session.time} – Cinema`}</title>
            <div className="booking__hall">
                <header className="booking__head">
                    <h1>
                        <Link to={`/film/${session.film.id}?day=${session.day}`}>{session.film.title}</Link>
                    </h1>
                    <p>
                        {weekdayLong(session.day)}, {dayMonth(session.day)}, {session.time}. {session.cinema}, screen {session.screen}. {session.language}
                        {session.subtitles !== 'None' && `, ${session.subtitles} subtitles`}.
                    </p>
                </header>
                <div className="screen" style={{ '--side': side * 2, '--far': view ? (viewRow - 1) / (ROWS - 1) : 0.4 }}>
                    <div className="screen__picture">
                        <FilmMedia film={session.film} />
                    </div>
                </div>
                <p className="hint">{view ? `The view from row ${viewRow}, seat ${viewSeat}` : `Choose up to ${MAX_SEATS} seats`}</p>
                <div ref={scroller} className="booking__scroll">
                    <Hall states={states} prices={prices} onToggle={toggle} onLook={setLooking} />
                </div>
                <ul className="legend">
                    <li><i className="seat" /> Free</li>
                    <li><i className="seat is-chosen" /> Your choice</li>
                    <li><i className="seat is-taken" /> Taken</li>
                    {own && <li><i className="seat is-own" /> Your ticket</li>}
                </ul>
            </div>
            <aside className="booking__side">
                <dl className="card price">
                    <div>
                        <i className="seat" />
                        <dt>Regular</dt>
                        <dd>{prices.regular}€</dd>
                    </div>
                    <div>
                        <i className="seat seat--vip" />
                        <dt>Vip</dt>
                        <dd>{prices.vip}€</dd>
                    </div>
                </dl>
                <div className={torn ? 'stack is-torn' : 'stack'} data-count={Math.min(chosen.length, 3)}>
                    <Ticket session={session} row={row} seat={seat} price={shown && priceFor(shown)} code={torn?.code ?? null} />
                </div>
                {chosen.length > 0 && (
                    <ul className="chosen" aria-label="Chosen seats">
                        {chosen.map(id => {
                            const [r, s] = parseSeat(id);
                            return (
                                <li key={id}>
                                    <button type="button" aria-label={`Remove row ${r}, seat ${s}`} onClick={() => toggle(id)}>
                                        {r}/{s} <Icon name="close" />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
                <button type="button" className="button booking__buy" onClick={buy}>
                    {chosen.length > 1 ? `Buy ${chosen.length} tickets` : 'Buy ticket'}
                    {total > 0 && <b>{total}€</b>}
                    <Icon name="cart" />
                </button>
                {own && (
                    <Link to="/tickets" className="text-link">
                        My tickets
                    </Link>
                )}
            </aside>
        </div>
    );
}

export function Booking() {
    const { session: id } = useParams();
    const session = useMemo(() => sessionById(id), [id]);
    if (!session || hasStarted(session)) return <NotFound />;
    return <BookingForm key={session.id} session={session} />;
}
