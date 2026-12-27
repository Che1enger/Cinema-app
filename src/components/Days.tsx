import { useEffect, useRef } from 'react';
import { PRICES } from '../data/schedule.ts';
import { dayMonth, isTuesday, weekday } from '../lib/time.ts';
import type { Day } from '../lib/time.ts';

interface Props {
    days: Day[];
    chosen: Day;
    onChoose: (day: Day) => void;
}

/** Дни — первый ряд кресел под экраном. Не помещаются — едут за пальцем. Вторник бордовый: он дешевле. */
export function Days({ days, chosen, onChoose }: Props) {
    const list = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const box = list.current!;
        const button = box.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (button) box.scrollTo({ left: button.offsetLeft - (box.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
    }, [chosen]);

    return (
        <div ref={list} className="days" role="group" aria-label="Day">
            {days.map(day => (
                <button key={day} type="button" className={isTuesday(day) ? 'key key--vip day' : 'key day'} aria-pressed={day === chosen} onClick={() => onChoose(day)}>
                    <b>{weekday(day)}</b>
                    <span>{dayMonth(day)}</span>
                    {isTuesday(day) && <i>{PRICES.tuesday}€</i>}
                </button>
            ))}
        </div>
    );
}
