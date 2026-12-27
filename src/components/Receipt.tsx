import type { ReactNode } from 'react';
import { cartLines, cartTotal } from '../data/snacks.ts';
import type { Cart } from '../data/snacks.ts';

/** Чек со списком и скидкой. Один и тот же в магазине и среди билетов. */
export function Receipt({ title, cart, children }: { title: string; cart: Cart; children?: ReactNode }) {
    const { discount, total } = cartTotal(cart);
    return (
        <div className="receipt">
            <h2>{title}</h2>
            <ul>
                {cartLines(cart).map(({ key, snack, size, price, count }) => (
                    <li key={key}>
                        <span>
                            {snack.name} {size}
                        </span>
                        <span>×{count}</span>
                        <span>{price * count}€</span>
                    </li>
                ))}
                {discount > 0 && (
                    <li className="receipt__sale">
                        <span>Popcorn + cola</span>
                        <span>−{discount}€</span>
                    </li>
                )}
            </ul>
            <p className="receipt__total">
                Total <b>{total}€</b>
            </p>
            {children}
        </div>
    );
}
