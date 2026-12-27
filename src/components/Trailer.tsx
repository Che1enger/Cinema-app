import { useEffect, useRef, useState } from 'react';
import type { Film } from '../data/films.ts';
import { Icon } from './Icon.tsx';

function TrailerDialog({ film, onClose }: { film: Film; onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        if (!dialog.current!.open) dialog.current!.showModal();
    }, []);
    return (
        <dialog ref={dialog} className="trailer-dialog" aria-label={`${film.title}, trailer`} onClose={onClose} onClick={event => event.target === dialog.current && dialog.current.close()}>
            <video src={film.trailer} poster={film.art} controls autoPlay playsInline />
            <button type="button" className="trailer-dialog__close" aria-label="Close" onClick={() => dialog.current!.close()}>
                <Icon name="close" />
            </button>
        </dialog>
    );
}

/** Трейлер лежит на сайте — открываем здесь. Если его нет, ищем официальный на YouTube. */
export function TrailerButton({ film }: { film: Film }) {
    const [open, setOpen] = useState(false);
    const content = (
        <>
            Trailer <Icon name="trailer" />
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
            {open && <TrailerDialog film={film} onClose={() => setOpen(false)} />}
        </>
    );
}

/** Кадр фильма: трейлер без звука, а если его нет — рисунок. */
export function FilmMedia({ film }: { film: Film }) {
    const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!film.trailer || calm) return <img src={film.art} alt="" draggable={false} />;
    return <video src={film.trailer} poster={film.art} autoPlay muted loop playsInline aria-hidden="true" ref={video => void (video && (video.muted = true))} />;
}
