import { Link } from 'react-router';
import { Receipt } from '../components/Receipt.tsx';
import { Barcode, Ticket } from '../components/Ticket.tsx';
import { hasStarted, parseSeat, sessionById } from '../data/schedule.ts';
import { cancelOrder, returnTicket, useStore } from '../lib/store.ts';
import { toMinutes } from '../lib/time.ts';
import { showToast } from '../lib/toast.ts';

export function Tickets() {
    const { tickets, orders } = useStore();
    const list = tickets
        .flatMap(ticket => {
            const session = sessionById(ticket.session);
            return session ? [{ ticket, session, over: hasStarted(session) }] : [];
        })
        .sort((a, b) => Number(a.over) - Number(b.over) || a.session.day.localeCompare(b.session.day) || toMinutes(a.session.time) - toMinutes(b.session.time));

    if (!list.length && !orders.length) {
        return (
            <div className="page empty">
                <title>My tickets – Cinema</title>
                <h1>No tickets yet</h1>
                <p>Choose a film and a seat, and the ticket will appear here.</p>
                <Link to="/" className="button">
                    Open the playbill
                </Link>
            </div>
        );
    }
    return (
        <div className="page">
            <title>My tickets – Cinema</title>
            <h1 className="page__title">My tickets</h1>
            <ul className="wallet">
                {list.map(({ ticket, session, over }) => {
                    const [row, seat] = parseSeat(ticket.seat);
                    return (
                        <li key={ticket.code} className={over ? 'is-over' : ''}>
                            <Ticket session={session} row={row} seat={seat} price={ticket.price} code={ticket.code}>
                                <p className="ticket__place">
                                    {session.cinema}, {session.language}
                                </p>
                            </Ticket>
                            <button
                                type="button"
                                className="text-link"
                                onClick={() => {
                                    returnTicket(ticket.code);
                                    showToast('success', over ? 'Ticket removed' : 'Ticket returned');
                                }}
                            >
                                {over ? 'Remove' : 'Return the ticket'}
                            </button>
                        </li>
                    );
                })}
                {orders.map(({ code, cart }) => (
                    <li key={code}>
                        <Receipt title="Snacks" cart={cart}>
                            <div className="receipt__stub">
                                <Barcode code={code} />
                                <p>{code}</p>
                            </div>
                        </Receipt>
                        <button
                            type="button"
                            className="text-link"
                            onClick={() => {
                                cancelOrder(code);
                                showToast('success', 'Order cancelled');
                            }}
                        >
                            Cancel the order
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
