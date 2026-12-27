import type { ReactNode } from 'react';
import { cartLines, cartTotal } from '../data/snacks.ts';
import type { Cart } from '../data/snacks.ts';

/** Чек со списком и скидкой. Один и тот же в магазине и среди билетов. */
export function Receipt({ cart, title, children }: { cart: Cart; title?: string; children?: ReactNode }) {
    const { discount, total } = cartTotal(cart);
    return (
        <div className="receipt">
            {title && <h2>{title}</h2>}
            <ul>
                {cartLines(cart).map(({ key, snack, size, price, count }) => (
                    <li key={key}>
                        <span>
                            {snack.name} {size}
                        </span>
                        <b>
                            {count} × {price}€
                        </b>
                    </li>
                ))}
                {discount > 0 && (
                    <li>
                        <span>Popcorn + cola</span>
                        <b>−{discount}€</b>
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
