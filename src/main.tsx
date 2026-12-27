import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles/base.css';
import './styles/shell.css';
import './styles/playbill.css';
import './styles/film.css';
import './styles/ticket.css';
import './styles/booking.css';
import './styles/market.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout.tsx';
import { About } from './pages/About.tsx';
import { Booking } from './pages/Booking.tsx';
import { FilmPage } from './pages/FilmPage.tsx';
import { Market } from './pages/Market.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { Playbill } from './pages/Playbill.tsx';
import { Tickets } from './pages/Tickets.tsx';

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            { path: '/', element: <Playbill /> },
            { path: '/film/:film', element: <FilmPage /> },
            { path: '/ticket/:session', element: <Booking /> },
            { path: '/market', element: <Market /> },
            { path: '/tickets', element: <Tickets /> },
            { path: '/about', element: <About /> },
            { path: '*', element: <NotFound /> },
        ],
    },
]);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);

// Билеты должны открываться и без интернета, у входа в зал.
// Сохраняем файлы после загрузки страницы, чтобы не отнимать у неё сеть.
if (import.meta.env.PROD) addEventListener('load', () => navigator.serviceWorker?.register('/sw.js').catch(() => {}));
