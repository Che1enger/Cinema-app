import type { ReactNode } from 'react';
import { code39 } from '../lib/code39.ts';
import type { Session } from '../data/schedule.ts';
import { ticketDate } from '../lib/time.ts';

/** Настоящий Code 39: на билете зашит его номер. */
export function Barcode({ code }: { code: string | null }) {
    const { bars, width } = code39(code ?? 'CINEMA');
    return (
        <svg className="barcode" viewBox={`0 0 ${width} 34`} preserveAspectRatio="none" role="img" aria-label={code ? `Barcode ${code}` : 'Barcode'}>
            {bars.map(([x, size]) => (
                <rect key={x} x={x} width={size} height="34" />
            ))}
        </svg>
    );
}

interface Props {
    session: Session;
    row?: number;
    seat?: number;
    price?: number;
    code: string | null;
    children?: ReactNode;
}

/** Билет: дырки, линия отрыва и поля стоят там же, где в старом приложении. */
export function Ticket({ session, row, seat, price, code, children }: Props) {
    const fields: [string, ReactNode][] = [
        ['Screen', session.screen], ['Row', row ?? '–'], ['Seat', seat ?? '–'],
        ['Price', price === undefined ? '–' : `${price}€`], ['Date', ticketDate(session.day)], ['Time', session.time],
    ];
    return (
        <div className="ticket">
            <div className="ticket__main">
                <img src={session.film.art} alt="" />
                <h2>{session.film.title}</h2>
                <dl>
                    {fields.map(([name, value]) => (
                        <div key={name}>
                            <dt>{name}</dt>
                            <dd key={String(value)}>{value}</dd>
                        </div>
                    ))}
                </dl>
                {children}
            </div>
            <div className="ticket__stub">
                <Barcode code={code} />
                {code && <p>{code}</p>}
            </div>
        </div>
    );
}
