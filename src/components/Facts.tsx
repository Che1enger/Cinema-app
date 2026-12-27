import type { ReactNode } from 'react';

/** Подписи с данными, как «Row 5, Seat 4, Price €10» на билете. Числа моноширинные, слова обычным шрифтом. */
export const Facts = ({ items, className = '' }: { items: [name: string, value: ReactNode][]; className?: string }) => (
    <dl className={`facts ${className}`}>
        {items.map(([name, value]) => (
            <div key={name}>
                <dt>{name}</dt>
                <dd className={typeof value === 'string' && /^\p{L}/u.test(value) ? 'is-words' : undefined}>{value}</dd>
            </div>
        ))}
    </dl>
);
