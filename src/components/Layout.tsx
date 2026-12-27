import { Link, NavLink, Outlet, ScrollRestoration, useMatch } from 'react-router';
import { useStore } from '../lib/store.ts';
import { closeToast, useToasts } from '../lib/toast.ts';
import { Icon } from './Icon.tsx';

const PAGES = [['/', 'Playbill', 'trailer'], ['/market', 'Market', 'cart'], ['/tickets', 'Tickets', 'ticket'], ['/about', 'About us', 'info']];

function Toaster() {
    return (
        <div className="toasts" role="status">
            {useToasts().map(({ id, kind, text, undo }) => (
                <div key={id} className={`toast toast--${kind}`}>
                    {text}
                    {undo && (
                        <button
                            type="button"
                            onClick={() => {
                                undo();
                                closeToast(id);
                            }}
                        >
                            Undo
                        </button>
                    )}
                </div>
            ))}
        </div>
    );
}

export function Layout() {
    const { tickets, orders } = useStore();
    const booking = useMatch('/ticket/:session');
    const count = tickets.length + orders.length;
    return (
        <div className={booking ? 'app is-booking' : 'app'}>
            <header className="header">
                <Link to="/" className="logo" aria-label="Cinema, home page">
                    C<i className="key" />NEMA
                </Link>
                {/* Меню — ряд кресел: чёрные свободны, жёлтое занято вами. На телефоне оно внизу, под большим пальцем. */}
                <nav className="menu" aria-label="Pages">
                    {PAGES.map(([path, label, icon]) => (
                        <NavLink key={path} to={path} viewTransition className="key menu__item">
                            <Icon name={icon} />
                            {label}
                            {path === '/tickets' && count > 0 && (
                                <span key={count} aria-label={`${count} saved`}>
                                    {count}
                                </span>
                            )}
                        </NavLink>
                    ))}
                </nav>
            </header>
            <main>
                <Outlet />
            </main>
            <footer className="footer">
                <p>A demo cinema: nothing is charged and tickets stay in this browser.</p>
                <p>
                    Made by <a href="https://ivan-synenko.vercel.app">Ivan Synenko</a>, <a href="https://github.com/Che1enger/Cinema-app">source code</a>
                </p>
            </footer>
            <Toaster />
            <ScrollRestoration />
        </div>
    );
}
