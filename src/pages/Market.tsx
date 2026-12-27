import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Icon } from '../components/Icon.tsx';
import { Receipt } from '../components/Receipt.tsx';
import { SNACKS, cartTotal, lineKey } from '../data/snacks.ts';
import type { Snack } from '../data/snacks.ts';
import { placeOrder, setCount, useStore } from '../lib/store.ts';
import { showToast } from '../lib/toast.ts';

function SnackCard({ snack }: { snack: Snack }) {
    const { cart } = useStore();
    const [size, setSize] = useState(snack.sizes[0][0]);
    const price = snack.sizes.find(([label]) => label === size)![1];
    const key = lineKey(snack, size);
    const count = cart[key] ?? 0;
    return (
        <li className="snack">
            <button type="button" className="snack__picture" aria-label={`Add ${snack.name} ${size}`} onClick={() => setCount(key, count + 1)}>
                <img src={snack.image} alt="" />
                {count > 0 && <span key={count}>{count}</span>}
            </button>
            <h2>{snack.name}</h2>
            <p className="snack__price">{price}€</p>
            <div className="snack__sizes" role="group" aria-label={`${snack.name}, size`}>
                {snack.sizes.length > 1 &&
                    snack.sizes.map(([label]) => (
                        <button key={label} type="button" aria-pressed={label === size} onClick={() => setSize(label)}>
                            {label}
                        </button>
                    ))}
            </div>
            <div className="snack__count">
                {count > 0 && (
                    <button type="button" aria-label={`Remove one ${snack.name} ${size}`} onClick={() => setCount(key, count - 1)}>
                        <Icon name="minus" />
                    </button>
                )}
                <button type="button" aria-label={`Add one ${snack.name} ${size}`} onClick={() => setCount(key, count + 1)}>
                    <Icon name="plus" />
                </button>
            </div>
        </li>
    );
}

export function Market() {
    const { cart } = useStore();
    const navigate = useNavigate();
    const side = useRef<HTMLElement>(null);
    const { items, total } = cartTotal(cart);
    const order = () => {
        placeOrder(total);
        showToast('success', 'Snacks ordered!');
        navigate('/tickets');
    };
    return (
        <div className="page market">
            <title>Market – Cinema</title>
            <h1 className="hidden">Market</h1>
            <ul className="snacks">
                {SNACKS.map(snack => (
                    <SnackCard key={snack.id} snack={snack} />
                ))}
            </ul>
            {items > 0 && (
                <button type="button" className="button market__bar" onClick={() => side.current!.scrollIntoView({ behavior: 'smooth' })}>
                    Your order <b>{total}€</b>
                </button>
            )}
            <aside ref={side} className="market__side">
                {items > 0 ? (
                    <Receipt title="Your order" cart={cart}>
                        <button type="button" className="button" onClick={order}>
                            Order <Icon name="cart" />
                        </button>
                        <p className="receipt__note">Show the barcode at the snack bar and skip the queue.</p>
                    </Receipt>
                ) : (
                    <div className="receipt receipt--empty">
                        <h2>Your order</h2>
                        <p>Add snacks and collect them before the film. Popcorn with cola is 1€ cheaper.</p>
                    </div>
                )}
            </aside>
        </div>
    );
}
