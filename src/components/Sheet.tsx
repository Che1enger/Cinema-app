import { useEffect, useRef } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { Icon } from './Icon.tsx';

const CLOSE_DISTANCE = 90;

/** Окно поверх страницы. На телефоне выезжает снизу, и его можно смахнуть вниз. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const startY = useRef<number | null>(null);
    useEffect(() => {
        if (!dialog.current!.open) dialog.current!.showModal();
    }, []);

    const pull = (event: PointerEvent) => (startY.current === null ? 0 : Math.max(0, event.clientY - startY.current));
    const release = (event: PointerEvent) => {
        if (pull(event) > CLOSE_DISTANCE) dialog.current!.close();
        else dialog.current!.style.translate = '';
        startY.current = null;
    };
    return (
        <dialog ref={dialog} className="sheet" aria-label={title} onClose={onClose} onClick={event => event.target === dialog.current && dialog.current.close()}>
            <div className="sheet__body">
                <header
                    className="sheet__head"
                    onPointerDown={event => {
                        if (event.pointerType === 'mouse' || (event.target as Element).closest('button')) return;
                        startY.current = event.clientY;
                        event.currentTarget.setPointerCapture(event.pointerId);
                    }}
                    onPointerMove={event => startY.current !== null && (dialog.current!.style.translate = `0 ${pull(event)}px`)}
                    onPointerUp={release}
                    onPointerCancel={release}
                >
                    <h2>{title}</h2>
                    <button type="button" className="key" aria-label="Close" onClick={() => dialog.current!.close()}>
                        <Icon name="close" />
                    </button>
                </header>
                {children}
            </div>
        </dialog>
    );
}
