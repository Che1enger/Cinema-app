import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { useStore } from '../lib/store.ts';
import { TOAST_TIME, closeToast, useToasts } from '../lib/toast.ts';
import { Icon } from './Icon.tsx';

const PAGES = [['/', 'Playbill'], ['/market', 'Market'], ['/about', 'About us']];

function Toaster() {
    return (
        <div className="toasts" role="status">
            {useToasts().map(({ id, kind, text }) => (
                <div key={id} className={`toast toast--${kind}`} style={{ '--time': `${TOAST_TIME}ms` }}>
                    <Icon name={kind === 'success' ? 'check' : 'close'} />
                    {text}
                    <button type="button" aria-label="Close" onClick={() => closeToast(id)}>
                        <Icon name="close" />
                    </button>
                </div>
            ))}
        </div>
    );
}

export function Layout() {
    const { tickets, orders } = useStore();
    const count = tickets.length + orders.length;
    return (
        <>
            <header className="header">
                <Link to="/" className="logo" aria-label="Cinema, home page">
                    C<span>I</span>NEMA
                </Link>
                <nav className="menu" aria-label="Pages">
                    {PAGES.map(([path, label]) => (
                        <NavLink key={path} to={path}>
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <NavLink to="/tickets" className="header__user" aria-label={`My tickets: ${count}`}>
                    <Icon name="user" />
                    {count > 0 && <span key={count}>{count}</span>}
                </NavLink>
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
        </>
    );
}
