import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Days } from '../components/Days.tsx';
import { Icon } from '../components/Icon.tsx';
import { FilmMedia, TrailerButton } from '../components/Trailer.tsx';
import { filmById } from '../data/films.ts';
import { TOTAL_SEATS, hasStarted, playbillDays, sessionsOf, takenSeats } from '../data/schedule.ts';
import type { Session } from '../data/schedule.ts';
import { useStore } from '../lib/store.ts';
import { duration } from '../lib/time.ts';
import { NotFound } from './NotFound.tsx';

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
    <div>
        <dt>{name}</dt>
        <dd>{children}</dd>
    </div>
);

function SessionCard({ session }: { session: Session }) {
    const own = useStore().tickets.filter(ticket => ticket.session === session.id).length;
    const free = TOTAL_SEATS - takenSeats(session).size - own;
    const started = hasStarted(session);
    return (
        <li className={started ? 'card session is-over' : 'card session'}>
            <div className="session__time">
                <b>{session.time}</b>
                Screen: {session.screen}
            </div>
            <dl>
                <Fact name="Available:">
                    <i className="ring" style={{ '--free': free / TOTAL_SEATS }} />
                    {free} seats
                </Fact>
                <Fact name="Hall:">{session.cinema}</Fact>
                <Fact name="Language:">{session.language}</Fact>
                <Fact name="Subtitles:">{session.subtitles}</Fact>
            </dl>
            {started ? (
                <span className="session__over">Already started</span>
            ) : (
                <Link to={`/ticket/${session.id}`} className="button" aria-label={`Buy, ${session.time}`}>
                    Buy <Icon name="cart" />
                </Link>
            )}
        </li>
    );
}

export function FilmPage() {
    const film = filmById(useParams().film);
    const [params, setParams] = useSearchParams();
    const [clear, setClear] = useState(false);
    if (!film) return <NotFound />;
    const days = playbillDays();
    const day = days.find(item => item === params.get('day')) ?? days[0];
    const photo = (x: number, y: number, zoom: number) => <img src={film.art} alt="" style={{ transformOrigin: `${x}% ${y}%`, scale: String(zoom) }} />;

    return (
        <>
            <title>{`${film.title} – Cinema`}</title>
            {/* Как в старом приложении: размытый трейлер становится чётким, когда на него навели или нажали. */}
            <section className={clear ? 'hero is-clear' : 'hero'} style={{ viewTransitionName: 'poster' }} onClick={() => setClear(!clear)}>
                <FilmMedia film={film} />
                <h1>{film.title}</h1>
            </section>
            <div className="page">
                <div className="about-film">
                    <div>
                        <h2>
                            {film.title} <span className="age">{film.age}</span>
                        </h2>
                        <dl className="facts">
                            <Fact name="Genre">{film.genres.join(', ')}</Fact>
                            <div className="facts__pair">
                                <Fact name="Director">{film.director}</Fact>
                                <Fact name="Run time">{duration(film.minutes)}</Fact>
                            </div>
                            <Fact name="Cast">{film.cast}</Fact>
                            <Fact name="Rating">
                                {film.rating} <Icon name="star" /> of 10
                            </Fact>
                        </dl>
                        <TrailerButton film={film} />
                    </div>
                    <div className="photos" aria-hidden="true">
                        <div>{photo(50, 50, 1)}</div>
                        {film.details.map(([x, y]) => (
                            <div key={x}>{photo(x, y, 2.4)}</div>
                        ))}
                    </div>
                </div>
                <div className="card sort sort--days">
                    <Days days={days} chosen={day} onChoose={value => setParams({ day: value }, { replace: true, preventScrollReset: true })} />
                </div>
                <ul className="sessions" aria-label="Sessions">
                    {sessionsOf(film, day).map(session => (
                        <SessionCard key={session.id} session={session} />
                    ))}
                </ul>
            </div>
        </>
    );
}
