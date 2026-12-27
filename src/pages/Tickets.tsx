import { Link } from 'react-router';
import { Receipt } from '../components/Receipt.tsx';
import { Barcode, Ticket } from '../components/Ticket.tsx';
import { hasStarted, sessionById } from '../data/schedule.ts';
import type { Session } from '../data/schedule.ts';
import { cancelOrder, restoreOrder, restoreTicket, returnTicket, useStore } from '../lib/store.ts';
import type { Ticket as Bought } from '../lib/store.ts';
import { dayMonth, toMinutes, weekdayLong } from '../lib/time.ts';
import { showToast } from '../lib/toast.ts';

interface Visit {
    session: Session;
    tickets: Bought[];
    over: boolean;
}

/** Билеты на один сеанс лежат вместе. Ближайший сеанс первым, прошедшие в конце. */
function visits(tickets: Bought[]): Visit[] {
    const groups = new Map<string, Bought[]>();
    for (const ticket of tickets) groups.set(ticket.session, [...(groups.get(ticket.session) ?? []), ticket]);
    return [...groups]
        .flatMap(([id, group]) => {
            const session = sessionById(id);
            return session ? [{ session, tickets: group, over: hasStarted(session) }] : [];
        })
        .sort((a, b) => Number(a.over) - Number(b.over) || a.session.day.localeCompare(b.session.day) || toMinutes(a.session.time) - toMinutes(b.session.time));
}

export function Tickets() {
    const { tickets, orders } = useStore();
    const list = visits(tickets);

    if (!list.length && !orders.length) {
        return (
            <div className="page empty">
                <title>My tickets – Cinema</title>
                <h1>No tickets yet</h1>
                <p>Choose a film and a seat, and the ticket will appear here. It opens without the internet too.</p>
                <Link to="/" className="button">
                    Open the playbill
                </Link>
            </div>
        );
    }
    return (
        <div className="page">
            <title>My tickets – Cinema</title>
            <h1>My tickets</h1>
            {list.map(({ session, tickets: group, over }) => (
                <section key={session.id} className={over ? 'visit is-over' : 'visit'}>
                    <h2>
                        {weekdayLong(session.day)}, {dayMonth(session.day)}, {session.time}
                    </h2>
                    <p>
                        {session.cinema}, screen {session.screen}. {session.language}
                    </p>
                    <ul className="strip">
                        {group.map(ticket => (
                            <li key={ticket.code}>
                                <Ticket ticket={ticket} session={session} />
                                <button
                                    type="button"
                                    className="text-link"
                                    onClick={() => {
                                        returnTicket(ticket.code);
                                        showToast('success', over ? 'Ticket removed' : 'Ticket returned', () => restoreTicket(ticket));
                                    }}
                                >
                                    {over ? 'Remove' : 'Return the ticket'}
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
            {orders.length > 0 && (
                <section className="visit">
                    <h2>Snacks</h2>
                    <ul className="strip">
                        {orders.map(order => (
                            <li key={order.code}>
                                <Receipt cart={order.cart}>
                                    <Barcode code={order.code} />
                                </Receipt>
                                <button
                                    type="button"
                                    className="text-link"
                                    onClick={() => {
                                        cancelOrder(order.code);
                                        showToast('success', 'Order cancelled', () => restoreOrder(order));
                                    }}
                                >
                                    Cancel the order
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
