import { useEffect, useRef } from 'react';
import { PRICES } from '../data/schedule.ts';
import { dayMonth, isTuesday, weekday } from '../lib/time.ts';
import type { Day } from '../lib/time.ts';
import { Icon } from './Icon.tsx';

interface Props {
    days: Day[];
    chosen: Day;
    onChoose: (day: Day) => void;
}

/** Лента дней. Стрелки листают её, на телефоне она едет за пальцем. */
export function Days({ days, chosen, onChoose }: Props) {
    const list = useRef<HTMLDivElement>(null);
    const scroll = (side: number) => list.current!.scrollBy({ left: side * list.current!.clientWidth * 0.8, behavior: 'smooth' });

    useEffect(() => {
        const box = list.current!;
        const button = box.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (button) box.scrollTo({ left: button.offsetLeft - (box.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
    }, [chosen]);

    return (
        <div className="days">
            <button type="button" className="days__arrow" aria-label="Earlier days" onClick={() => scroll(-1)}>
                <Icon name="left" />
            </button>
            <div ref={list} className="days__list" role="group" aria-label="Day">
                {days.map(day => (
                    <button key={day} type="button" className="day" aria-pressed={day === chosen} onClick={() => onChoose(day)}>
                        <b>{weekday(day)}</b>
                        {dayMonth(day)}
                        {isTuesday(day) && <i>{PRICES.tuesday}€</i>}
                    </button>
                ))}
            </div>
            <button type="button" className="days__arrow" aria-label="Later days" onClick={() => scroll(1)}>
                <Icon name="right" />
            </button>
        </div>
    );
}
