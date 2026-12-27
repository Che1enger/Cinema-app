import { useState } from 'react';
import type { CSSProperties } from 'react';
import popcorn from '../assets/snacks/popcorn.svg';

interface Kernel {
    id: number;
    style: CSSProperties;
}
const KERNELS = 12;
let lastId = 0;

/** Ведро попкорна со старой страницы. Если нажать, попкорн вылетает. */
function Popcorn() {
    const [kernels, setKernels] = useState<Kernel[]>([]);
    const pop = () => {
        const next = Array.from({ length: KERNELS }, () => {
            const style = { '--x': `${(Math.random() - 0.5) * 340}px`, '--y': `${-120 - Math.random() * 190}px`, '--turn': `${(Math.random() - 0.5) * 900}deg`, left: `${28 + Math.random() * 44}%`, animationDelay: `${Math.random() * 120}ms` };
            return { id: ++lastId, style };
        });
        setKernels(now => [...now, ...next].slice(-KERNELS * 5));
    };
    return (
        <button type="button" className="key popcorn" aria-label="Pop the popcorn" onClick={pop}>
            {kernels.map(({ id, style }) => (
                <i key={id} style={style} onAnimationEnd={() => setKernels(now => now.filter(kernel => kernel.id !== id))} />
            ))}
            <img src={popcorn} width="240" height="240" alt="" />
        </button>
    );
}

export const About = () => (
    <div className="page about-page">
        <title>About us – Cinema</title>
        <h1>About us</h1>
        <div className="about">
            <div className="about__text">
                <p>Welcome to Cinema! Here you can enjoy the best films in a cozy and comfortable atmosphere.</p>
                <p>
                    Our cinema was founded in 2005 and has since become one of the most popular places for film lovers. Our team constantly follows the trends of cinema and selects the best films
                    from the world film industry for you.
                </p>
                <p>High-quality sound and picture come from modern projection technology. Several halls let us show films of different genres at the same time.</p>
                <p>You can order tickets online: save the trip to the box office and choose a convenient seat in advance.</p>
                <p>In the cinema lounges you can buy drinks and popcorn to enjoy the film to the fullest. We hope your visit leaves vivid impressions and you will return to us again and again!</p>
            </div>
            <Popcorn />
        </div>
    </div>
);
