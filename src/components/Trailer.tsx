import { useState } from 'react';
import type { Film } from '../data/films.ts';
import { Icon } from './Icon.tsx';
import { Sheet } from './Sheet.tsx';

/** Трейлер лежит на сайте — открываем здесь. Если его нет, ищем официальный на YouTube. */
export function TrailerButton({ film }: { film: Film }) {
    const [open, setOpen] = useState(false);
    const content = (
        <>
            <Icon name="trailer" /> Trailer
        </>
    );
    if (!film.trailer) {
        const query = encodeURIComponent(`${film.title} official trailer`);
        return (
            <a className="button trailer" href={`https://www.youtube.com/results?search_query=${query}`} target="_blank" rel="noopener" aria-label={`${film.title}: trailer on YouTube`}>
                {content}
            </a>
        );
    }
    return (
        <>
            <button type="button" className="button trailer" aria-label={`${film.title}: trailer`} onClick={() => setOpen(true)}>
                {content}
            </button>
            {open && (
                <Sheet title={film.title} onClose={() => setOpen(false)}>
                    <video className="trailer-video" src={film.trailer} poster={film.art} controls autoPlay playsInline />
                </Sheet>
            )}
        </>
    );
}

/** Кадр фильма: короткий ролик без звука. Нет ролика или просили экономить — рисунок. */
export function FilmMedia({ film }: { film: Film }) {
    const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData);
    if (!film.loop || calm) return <img src={film.art} alt="" draggable={false} />;
    return <video src={film.loop} poster={film.art} autoPlay muted loop playsInline aria-hidden="true" ref={video => void (video && (video.muted = true))} />;
}
