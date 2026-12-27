import { useSyncExternalStore } from 'react';

export interface Toast {
    id: number;
    kind: 'success' | 'error';
    text: string;
}
export const TOAST_TIME = 3500;

let toasts: Toast[] = [];
let lastId = 0;
const listeners = new Set<() => void>();
const set = (next: Toast[]) => {
    toasts = next;
    for (const listener of listeners) listener();
};
const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useToasts = () => useSyncExternalStore(subscribe, () => toasts);
export const closeToast = (id: number) => set(toasts.filter(toast => toast.id !== id));

export function showToast(kind: Toast['kind'], text: string) {
    const id = ++lastId;
    set([...toasts.filter(toast => toast.text !== text), { id, kind, text }].slice(-3));
    setTimeout(() => closeToast(id), TOAST_TIME);
}
