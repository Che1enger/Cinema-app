import type { PointerEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Days } from '../components/Days.tsx';
import { Facts } from '../components/Facts.tsx';
import { Icon } from '../components/Icon.tsx';
import { Screen } from '../components/Screen.tsx';
import { FilmMedia, TrailerButton } from '../components/Trailer.tsx';
import { filmById } from '../data/films.ts';
import { TOTAL_SEATS, hasStarted, playbillDays, priceOf, sessionsOf, takenSeats } from '../data/schedule.ts';
import type { Session } from '../data/schedule.ts';
import { useStore } from '../lib/store.ts';
import { duration } from '../lib/time.ts';
import { NotFound } from './NotFound.tsx';

function SessionRow({ session }: { session: Session }) {
    const own = useStore().tickets.filter(ticket => ticket.session === session.id).length;
    const free = TOTAL_SEATS - takenSeats(session).size - own;
    return (
        <li className="session">
            <b className="session__time">{session.time}</b>
            <Facts
                items={[
                    ['Available', <><i className="ring" style={{ '--free': free / TOTAL_SEATS }} />{free} seats</>],
                    ['Hall', `${session.cinema}, ${session.screen}`],
                    ['Language', session.language],
                    ['Subtitles', session.subtitles],
                ]}
            />
            <Link to={`/ticket/${session.id}`} viewTransition className="button" aria-label={`Buy, ${session.time}`}>
                Buy {priceOf(session)}€
            </Link>
        </li>
    );
}

function turnScreen(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse') event.currentTarget.style.setProperty('--side', String((event.clientX / innerWidth) * 2 - 1));
}

export function FilmPage() {
    const film = filmById(useParams().film);
    const [params, setParams] = useSearchParams();
    if (!film) return <NotFound />;
    const days = playbillDays();
    const day = days.find(item => item === params.get('day')) ?? days[0];
    const sessions = sessionsOf(film, day).filter(session => !hasStarted(session));

    return (
        <div className="page film-page" onPointerMove={turnScreen}>
            <title>{`${film.title} – Cinema`}</title>
            <div className="film-page__screen" style={{ viewTransitionName: 'poster' }}>
                <Screen>
                    <FilmMedia film={film} />
                </Screen>
            </div>
            <h1>{film.title}</h1>
            <div className="film-page__about">
                <div className="film-page__facts">
                    <Facts
                        items={[
                            ['Genre', film.genres.join(', ')],
                            ['Run time', duration(film.minutes)],
                            ['Age', film.age],
                            ['Rating', <>{film.rating} <Icon name="star" /> of 10</>],
                            ['Director', film.director],
                            ['Cast', film.cast],
                        ]}
                    />
                    <TrailerButton film={film} />
                </div>
                <div className="photos" aria-hidden="true">
                    <div>
                        <img src={film.art} alt="" />
                    </div>
                    {film.details.map(([x, y]) => (
                        <div key={x}>
                            <img src={film.art} alt="" style={{ transformOrigin: `${x}% ${y}%`, scale: '2.4' }} />
                        </div>
                    ))}
                </div>
            </div>
            <Days days={days} chosen={day} onChoose={value => setParams({ day: value }, { replace: true, preventScrollReset: true })} />
            <ul className="sessions" aria-label="Sessions">
                {sessions.map(session => (
                    <SessionRow key={session.id} session={session} />
                ))}
            </ul>
            {!sessions.length && <p>All sessions of this day have started. Choose another day.</p>}
        </div>
    );
}
