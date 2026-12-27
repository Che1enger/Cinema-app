import type { Session } from '../data/schedule.ts';
import { parseSeat } from '../data/schedule.ts';
import { code39 } from '../lib/code39.ts';
import type { Ticket as Bought } from '../lib/store.ts';
import { ticketDate } from '../lib/time.ts';
import { Facts } from './Facts.tsx';

/** Настоящий Code 39: на билете зашит его номер. */
export function Barcode({ code }: { code: string }) {
    const { bars, width } = code39(code);
    return (
        <div className="barcode">
            <svg viewBox={`0 0 ${width} 34`} preserveAspectRatio="none" role="img" aria-label={`Barcode ${code}`}>
                {bars.map(([x, size]) => (
                    <rect key={x} x={x} width={size} height="34" />
                ))}
            </svg>
            <p>{code}</p>
        </div>
    );
}

/** Купленный билет: дырки, линия отрыва и поля стоят там же, где в старом приложении. */
export function Ticket({ ticket, session }: { ticket: Bought; session: Session }) {
    const [row, seat] = parseSeat(ticket.seat);
    return (
        <article className="ticket">
            <img src={session.film.art} alt="" />
            <h3>{session.film.title}</h3>
            <Facts
                items={[
                    ['Screen', session.screen], ['Row', row], ['Seat', seat],
                    ['Price', `${ticket.price}€`], ['Date', ticketDate(session.day)], ['Time', session.time],
                ]}
            />
            <Barcode code={ticket.code} />
        </article>
    );
}
