import { useCallback, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Facts } from '../components/Facts.tsx';
import { Hall } from '../components/Hall.tsx';
import type { SeatState } from '../components/Hall.tsx';
import { Icon } from '../components/Icon.tsx';
import { Screen } from '../components/Screen.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { Ticket } from '../components/Ticket.tsx';
import { FilmMedia } from '../components/Trailer.tsx';
import { ROWS, bestSeats, hasStarted, isVip, parseSeat, priceOf, ranges, seatsIn, sessionById, takenSeats } from '../data/schedule.ts';
import type { SeatId, Session } from '../data/schedule.ts';
import { buyTickets, useStore } from '../lib/store.ts';
import type { Ticket as Bought } from '../lib/store.ts';
import { dayMonth, weekday } from '../lib/time.ts';
import { showToast } from '../lib/toast.ts';
import { NotFound } from './NotFound.tsx';

const MAX_SEATS = 6;

/** Ряд и места для билета. Длинный список не влезет на телефон рядом с кнопкой, тогда показываем количество. */
function describe(chosen: SeatId[]): [row: string, seat: string] {
    const seats = chosen.map(parseSeat);
    const rows = [...new Set(seats.map(([row]) => row))];
    if (!rows.length) return ['–', '–'];
    const row = ranges(rows);
    const seat = rows.length > 1 ? '' : ranges(seats.map(([, number]) => number));
    return [row.length > 5 ? `${rows.length} rows` : row, !seat || seat.length > 7 ? `${seats.length} seats` : seat];
}

function BookingForm({ session }: { session: Session }) {
    const { tickets } = useStore();
    const navigate = useNavigate();
    const [chosen, setChosen] = useState<SeatId[]>([]);
    const [looking, setLooking] = useState<SeatId | null>(null);
    const [target, setTarget] = useState<SeatId | null>(null);
    const [bought, setBought] = useState<Bought[]>([]);

    const states = useMemo(() => {
        const map = new Map<SeatId, SeatState>();
        for (const id of takenSeats(session)) map.set(id, 'taken');
        for (const id of chosen) map.set(id, 'chosen');
        for (const ticket of tickets) if (ticket.session === session.id) map.set(ticket.seat, 'own');
        return map;
    }, [session, chosen, tickets]);
    const prices = useMemo(() => ({ regular: priceOf(session), vip: priceOf(session, true) }), [session]);
    const priceFor = (id: SeatId) => (isVip(parseSeat(id)[0]) ? prices.vip : prices.regular);
    const total = chosen.reduce((sum, id) => sum + priceFor(id), 0);

    const latest = useRef({ states, chosen });
    latest.current = { states, chosen };
    const toggle = useCallback((id: SeatId) => {
        const { states: now, chosen: seats } = latest.current;
        const state = now.get(id);
        if (state === 'taken') return showToast('error', 'This seat is taken');
        if (state === 'own') return showToast('error', 'You already have a ticket for this seat');
        if (state !== 'chosen' && seats.length >= MAX_SEATS) return showToast('error', `You can choose up to ${MAX_SEATS} seats`);
        navigator.vibrate?.(8);
        setLooking(id);
        setChosen(state === 'chosen' ? seats.filter(seat => seat !== id) : [...seats, id]);
    }, []);

    const chooseBest = (count: number) => {
        const seats = bestSeats(id => states.get(id) === 'taken' || states.get(id) === 'own', count);
        if (!seats.length) return showToast('error', `No ${count} free seats together`);
        const middle = seats[Math.floor(count / 2)];
        setChosen(seats);
        setLooking(middle);
        setTarget(middle);
    };

    const buy = () => {
        if (!chosen.length) return showToast('error', 'Choose a seat first');
        if (hasStarted(session)) return showToast('error', 'This session has already started');
        setBought(buyTickets(session.id, chosen.map(seat => ({ seat, price: priceFor(seat) }))));
        setChosen([]);
        setLooking(null);
    };
    // Возвращаемся туда, откуда пришли. Если страницу открыли по ссылке — к фильму.
    const back = () => (history.state?.idx > 0 ? navigate(-1) : navigate(`/film/${session.film.id}?day=${session.day}`));

    const view = looking ?? chosen.at(-1) ?? null;
    const [viewRow, viewSeat] = view ? parseSeat(view) : [4, 11.5];
    const [row, seat] = describe(chosen);
    const own = tickets.some(ticket => ticket.session === session.id);

    return (
        <div className="page booking">
            <title>{`${session.film.title}, ${session.time} – Cinema`}</title>
            <div className="booking__top">
                <header className="booking__head">
                    <button type="button" className="key" aria-label="Back" onClick={back}>
                        <Icon name="left" />
                    </button>
                    <div>
                        <h1>
                            <Link to={`/film/${session.film.id}?day=${session.day}`}>{session.film.title}</Link>
                        </h1>
                        <p>
                            {weekday(session.day)} {dayMonth(session.day)}, {session.time}. {session.cinema}, {session.language}
                            {session.subtitles !== 'None' && ` with ${session.subtitles} subtitles`}
                        </p>
                    </div>
                </header>
                <Screen side={((viewSeat - 0.5) / seatsIn(viewRow)) * 2 - 1} far={(viewRow - 1) / (ROWS - 1)}>
                    <FilmMedia film={session.film} />
                </Screen>
                <div className="booking__help">
                    <ul className="legend">
                        <li><i className="key" /> Regular {prices.regular}€</li>
                        <li><i className="key key--vip" /> VIP {prices.vip}€</li>
                        <li><i className="key is-taken" /> Taken</li>
                        {own && <li><i className="key is-own" /> Yours</li>}
                    </ul>
                    <div className="best" role="group" aria-label="Find the best seats">
                        <span>Best seats for</span>
                        {[1, 2, 3, 4].map(count => (
                            <button key={count} type="button" className="key key--glass" aria-label={`${count}`} onClick={() => chooseBest(count)}>
                                {count}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <Hall states={states} prices={prices} target={target} onToggle={toggle} onLook={setLooking} hint={view ? `The view from row ${viewRow}, seat ${viewSeat}` : `Choose up to ${MAX_SEATS} seats`} />
            <div className="pass">
                <Facts items={[['Row', row], ['Seat', seat], ['Price', `${total || prices.regular}€`], ['Screen', session.screen], ['Time', session.time]]} />
                <button type="button" className="button" onClick={buy}>
                    <span>
                        Buy {chosen.length > 1 ? chosen.length : ''}
                        <span className="pass__word"> {chosen.length > 1 ? 'tickets' : 'ticket'}</span>
                    </span>
                </button>
            </div>
            {bought.length > 0 && (
                <Sheet title={bought.length > 1 ? `${bought.length} tickets purchased!` : 'Ticket purchased!'} onClose={() => setBought([])}>
                    <ul className="strip">
                        {bought.map(ticket => (
                            <li key={ticket.code}>
                                <Ticket ticket={ticket} session={session} />
                            </li>
                        ))}
                    </ul>
                    <div className="sheet__actions">
                        <Link to="/market" className="button button--glass">
                            Add snacks
                        </Link>
                        <Link to="/tickets" className="button button--sun">
                            My tickets
                        </Link>
                    </div>
                </Sheet>
            )}
        </div>
    );
}

export function Booking() {
    const { session: id } = useParams();
    const session = useMemo(() => sessionById(id), [id]);
    if (!session || hasStarted(session)) return <NotFound />;
    return <BookingForm key={session.id} session={session} />;
}
