import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { PRICES, playbillDays } from '../data/schedule.ts';
import { addDays, isTuesday } from '../lib/time.ts';
import { Icon } from './Icon.tsx';

const SLIDE_TIME = 10_000;

function offers() {
    const days = playbillDays();
    return [
        { color: 'sun', title: `${PRICES.tuesday}€ on Tuesdays`, text: 'Every regular seat, any film.', to: `/?day=${days.find(isTuesday)}`, action: 'Choose Tuesday' },
        { color: 'vip', title: 'Popcorn + cola = −1€', text: 'Take them together, in any size.', to: '/market', action: 'Open the market' },
        { color: 'paper', title: `${PRICES.morning}€ before noon`, text: 'Regular seats, every morning film.', to: `/?day=${addDays(days[0], 1)}`, action: 'See tomorrow' },
    ];
}

/** Лента SALE из старого приложения идёт на экране зала. */
export function SaleBanner() {
    const [slides] = useState(offers);
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [held, setHeld] = useState(false);
    const [seen, setSeen] = useState(true);
    const banner = useRef<HTMLElement>(null);

    // Прокрутили мимо — лента и смена слайдов стоят.
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
        observer.observe(banner.current!);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (paused || held || !seen) return;
        const timer = setTimeout(() => setCurrent((current + 1) % slides.length), SLIDE_TIME);
        return () => clearTimeout(timer);
    }, [current, paused, held, seen, slides.length]);

    return (
        <section
            ref={banner}
            className={paused || !seen ? 'sale is-paused' : 'sale'}
            aria-label="Offers"
            onPointerEnter={event => event.pointerType === 'mouse' && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
        >
            <div className="sale__screen">
                {slides.map(({ color, title, text, to, action }, i) => (
                    <div key={color} className={`sale__slide sale__slide--${color}`} inert={i !== current}>
                        <div className="tape" />
                        <div className="sale__card">
                            <h2>{title}</h2>
                            <p>{text}</p>
                            <Link to={to} className="button" preventScrollReset={to !== '/market'}>
                                {action}
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
            <div className="sale__dots">
                {slides.map(({ title }, i) => (
                    <button key={title} type="button" aria-label={title} aria-pressed={i === current} onClick={() => setCurrent(i)} />
                ))}
                <button type="button" className="sale__pause" aria-label={paused ? 'Play the offers' : 'Pause the offers'} onClick={() => setPaused(!paused)}>
                    <Icon name={paused ? 'play' : 'pause'} />
                </button>
            </div>
        </section>
    );
}
