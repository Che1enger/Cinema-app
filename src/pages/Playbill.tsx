import type { PointerEvent } from 'react';
import { Link, useSearchParams, useViewTransitionState } from 'react-router';
import { Days } from '../components/Days.tsx';
import { Facts } from '../components/Facts.tsx';
import { Pick } from '../components/Pick.tsx';
import { SaleBanner } from '../components/SaleBanner.tsx';
import { TrailerButton } from '../components/Trailer.tsx';
import { FILMS, GENRES } from '../data/films.ts';
import type { Film } from '../data/films.ts';
import { CINEMAS, hasStarted, playbillDays, priceOf, sessionsOf } from '../data/schedule.ts';
import type { Session } from '../data/schedule.ts';
import { dayMonth, duration, weekdayLong } from '../lib/time.ts';

function FilmCard({ film, sessions }: { film: Film; sessions: Session[] }) {
    const path = `/film/${film.id}?day=${sessions[0].day}`;
    const opening = useViewTransitionState(path);
    const prices = sessions.filter(session => !hasStarted(session)).map(session => priceOf(session));
    return (
        <article className="film">
            <Link to={path} viewTransition className="film__poster" tabIndex={-1} aria-hidden="true" style={{ viewTransitionName: opening ? 'poster' : undefined }}>
                <img src={film.art} alt="" />
            </Link>
            <div className="film__main">
                <h2>
                    <Link to={path} viewTransition>
                        {film.title}
                    </Link>
                </h2>
                <Facts items={[['Genre', film.genres.join(', ')], ['Run time', duration(film.minutes)], ['Age', film.age]]} />
                <ul className="times" aria-label={`${film.title}, sessions`}>
                    {sessions.map(session => {
                        const content = (
                            <>
                                <b>{session.time}</b>
                                {priceOf(session)}€
                            </>
                        );
                        return (
                            <li key={session.id}>
                                {hasStarted(session) ? (
                                    <span className="key time is-taken" title="This session has started">{content}</span>
                                ) : (
                                    <Link to={`/ticket/${session.id}`} viewTransition className="key time" title={`${session.cinema}, screen ${session.screen}, ${session.language}`}>{content}</Link>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </div>
            <div className="film__stub">
                <Facts items={[['Tickets from', prices.length ? `${Math.min(...prices)}€` : '–']]} />
                <TrailerButton film={film} />
            </div>
        </article>
    );
}

/** Экран поворачивается вслед за курсором: будто пересаживаетесь вдоль ряда. */
function turnScreen(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse') event.currentTarget.style.setProperty('--side', String((event.clientX / innerWidth) * 2 - 1));
}

export function Playbill() {
    const [params, setParams] = useSearchParams();
    const days = playbillDays();
    const day = days.find(item => item === params.get('day')) ?? days[0];
    const genre = GENRES.find(item => item === params.get('genre')) ?? '';
    const cinema = CINEMAS.find(item => item === params.get('cinema')) ?? '';
    const change = (name: string, value: string) =>
        setParams(
            now => {
                if (value) now.set(name, value);
                else now.delete(name);
                return now;
            },
            { replace: true, preventScrollReset: true },
        );

    const films = FILMS.filter(film => !genre || film.genres.includes(genre))
        .map(film => ({ film, sessions: sessionsOf(film, day).filter(session => !cinema || session.cinema === cinema) }))
        .filter(({ sessions }) => sessions.length > 0);

    return (
        <div className="page" onPointerMove={turnScreen}>
            <SaleBanner />
            <Days days={days} chosen={day} onChoose={value => change('day', value)} />
            <div className="playbill__head">
                <h1>
                    {weekdayLong(day)}, {dayMonth(day)}
                </h1>
                <Pick icon="pin" label="Cinema" value={cinema} all="All Tallinn" options={CINEMAS} onChange={value => change('cinema', value)} />
                <Pick icon="filter" label="Genre" value={genre} all="All movies" options={GENRES} onChange={value => change('genre', value)} />
            </div>
            {films.map(({ film, sessions }) => (
                <FilmCard key={film.id} film={film} sessions={sessions} />
            ))}
            {!films.length && (
                <div className="empty">
                    <p>No sessions like this on {weekdayLong(day)}.</p>
                    <button type="button" className="button" onClick={() => setParams({ day }, { replace: true })}>
                        Show all movies
                    </button>
                </div>
            )}
        </div>
    );
}
