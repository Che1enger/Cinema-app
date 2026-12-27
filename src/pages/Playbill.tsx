import { Link, useSearchParams, useViewTransitionState } from 'react-router';
import { Days } from '../components/Days.tsx';
import { Icon } from '../components/Icon.tsx';
import { SaleBanner } from '../components/SaleBanner.tsx';
import { TrailerButton } from '../components/Trailer.tsx';
import { FILMS, GENRES } from '../data/films.ts';
import type { Film } from '../data/films.ts';
import { CINEMAS, hasStarted, playbillDays, priceOf, sessionsOf } from '../data/schedule.ts';
import type { Session } from '../data/schedule.ts';
import { duration, weekdayLong } from '../lib/time.ts';

function FilmCard({ film, sessions }: { film: Film; sessions: Session[] }) {
    const path = `/film/${film.id}?day=${sessions[0].day}`;
    const opening = useViewTransitionState(path);
    return (
        <article className="card film">
            <Link to={path} viewTransition className="film__poster" tabIndex={-1} aria-hidden="true" style={{ viewTransitionName: opening ? 'poster' : undefined }}>
                <img src={film.art} alt="" />
            </Link>
            <div className="film__head">
                <h2>
                    <Link to={path} viewTransition>
                        {film.title}
                    </Link>
                </h2>
                <dl className="film__facts">
                    <div>
                        <dt>Genre</dt>
                        <dd>{film.genres.join(', ')}</dd>
                    </div>
                    <div>
                        <dt>Run time</dt>
                        <dd>{duration(film.minutes)}</dd>
                    </div>
                    <div>
                        <dt>Age</dt>
                        <dd>{film.age}</dd>
                    </div>
                </dl>
            </div>
            <TrailerButton film={film} />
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
                                <span className="time" title="This session has started">{content}</span>
                            ) : (
                                <Link to={`/ticket/${session.id}`} className="time" title={`${session.cinema}, screen ${session.screen}, ${session.language}`}>{content}</Link>
                            )}
                        </li>
                    );
                })}
            </ul>
        </article>
    );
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
        <div className="page">
            <h1 className="hidden">Playbill</h1>
            <SaleBanner />
            <div className="card sort">
                <label className="sort__city">
                    <Icon name="pin" />
                    <span>{cinema || 'Tallinn'}</span>
                    <select aria-label="Cinema" value={cinema} onChange={event => change('cinema', event.target.value)}>
                        <option value="">Tallinn, all cinemas</option>
                        {CINEMAS.map(name => (
                            <option key={name}>{name}</option>
                        ))}
                    </select>
                </label>
                <Days days={days} chosen={day} onChoose={value => change('day', value)} />
                <label className="sort__filter">
                    <Icon name="filter" />
                    <span>
                        <small>Filter</small>
                        {genre || 'All movies'}
                    </span>
                    <select aria-label="Genre" value={genre} onChange={event => change('genre', event.target.value)}>
                        <option value="">All movies</option>
                        {GENRES.map(name => (
                            <option key={name}>{name}</option>
                        ))}
                    </select>
                </label>
            </div>
            {films.map(({ film, sessions }) => (
                <FilmCard key={film.id} film={film} sessions={sessions} />
            ))}
            {!films.length && (
                <p className="empty">
                    No sessions like this on {weekdayLong(day)}.{' '}
                    <button type="button" className="text-link" onClick={() => setParams({ day }, { replace: true })}>
                        Show all movies
                    </button>
                </p>
            )}
        </div>
    );
}
