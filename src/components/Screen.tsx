import type { ReactNode } from 'react';

interface Props {
    children?: ReactNode;
    /** Откуда смотрим: от −1 (левый край) до 1 (правый). */
    side?: number;
    /** Насколько далеко: 0 — первый ряд, 1 — последний. */
    far?: number;
}

/** Экран зала. Поворачивается к зрителю и освещает пол под собой. */
export const Screen = ({ children, side, far }: Props) => (
    <div className="screen" style={{ '--side': side, '--far': far }}>
        <div className="screen__frame">{children}</div>
    </div>
);
