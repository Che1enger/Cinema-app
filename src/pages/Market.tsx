import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Icon } from '../components/Icon.tsx';
import { Receipt } from '../components/Receipt.tsx';
import { Sheet } from '../components/Sheet.tsx';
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
    const add = () => {
        navigator.vibrate?.(8);
        setCount(key, count + 1);
    };
    return (
        <li className="snack">
            <button type="button" className="snack__picture" aria-label={`Add ${snack.name} ${size}`} onClick={add}>
                <img src={snack.image} width="240" height="240" alt="" />
            </button>
            <div className="snack__head">
                <h2>{snack.name}</h2>
                <b>{price}€</b>
            </div>
            {snack.sizes.length > 1 && (
                <div className="snack__sizes" role="group" aria-label={`${snack.name}, size`}>
                    {snack.sizes.map(([label]) => (
                        <button key={label} type="button" className="key" aria-pressed={label === size} onClick={() => setSize(label)}>
                            {label}
                        </button>
                    ))}
                </div>
            )}
            <div className="snack__count">
                {count > 0 ? (
                    <>
                        <button type="button" className="key" aria-label={`Remove one ${snack.name} ${size}`} onClick={() => setCount(key, count - 1)}>
                            <Icon name="minus" />
                        </button>
                        <b key={count}>{count}</b>
                        <button type="button" className="key" aria-label={`Add one ${snack.name} ${size}`} onClick={add}>
                            <Icon name="plus" />
                        </button>
                    </>
                ) : (
                    <button type="button" className="key" aria-label={`Add one ${snack.name} ${size}`} onClick={add}>
                        Add
                    </button>
                )}
            </div>
        </li>
    );
}

export function Market() {
    const { cart } = useStore();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const { items, total } = cartTotal(cart);
    const order = () => {
        placeOrder(total);
        showToast('success', 'Snacks ordered!');
        navigate('/tickets');
    };
    const receipt = (title?: string) => (
        <Receipt cart={cart} title={title}>
            <button type="button" className="button" onClick={order}>
                Order
            </button>
            <p className="receipt__note">Show the barcode at the snack bar and skip the queue.</p>
        </Receipt>
    );
    return (
        <div className="page market">
            <title>Market – Cinema</title>
            <h1>Market</h1>
            <ul className="snacks">
                {SNACKS.map(snack => (
                    <SnackCard key={snack.id} snack={snack} />
                ))}
            </ul>
            <aside className="market__side">
                {items > 0 ? (
                    receipt('Your order')
                ) : (
                    <div className="receipt">
                        <h2>Your order</h2>
                        <p>Add snacks and collect them before the film. Popcorn with cola is 1€ cheaper.</p>
                    </div>
                )}
            </aside>
            {items > 0 && (
                <button type="button" className="button button--sun market__bar" onClick={() => setOpen(true)}>
                    Your order <b>{total}€</b>
                </button>
            )}
            {open && items > 0 && (
                <Sheet title="Your order" onClose={() => setOpen(false)}>
                    {receipt()}
                </Sheet>
            )}
        </div>
    );
}
