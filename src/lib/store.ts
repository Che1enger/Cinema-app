import { useSyncExternalStore } from 'react';
import type { SeatId } from '../data/schedule.ts';
import type { Cart } from '../data/snacks.ts';

export interface Ticket {
    code: string;
    session: string;
    seat: SeatId;
    price: number;
}
export interface Order {
    code: string;
    cart: Cart;
    total: number;
}
interface State {
    tickets: Ticket[];
    orders: Order[];
    cart: Cart;
}

const KEY = 'cinema';
const empty: State = { tickets: [], orders: [], cart: {} };
const listeners = new Set<() => void>();

function read(): State {
    try {
        // Начос раньше были одного размера.
        const saved = (localStorage.getItem(KEY) ?? '{}').replaceAll('"nachos/"', '"nachos/M"');
        return { ...empty, ...JSON.parse(saved) };
    } catch {
        return empty;
    }
}
let state = read();

function set(part: Partial<State>) {
    state = { ...state, ...part };
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
        // хранилище закрыто: билеты проживут до закрытия вкладки
    }
    for (const listener of listeners) listener();
}

// Билет куплен в соседней вкладке — здесь место тоже должно стать занятым.
addEventListener('storage', event => {
    if (event.key !== KEY) return;
    state = read();
    for (const listener of listeners) listener();
});

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};
export const useStore = () => useSyncExternalStore(subscribe, () => state);

const SIGNS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // без похожих 0/O и 1/I
const newCode = (prefix: string) => `${prefix}-${[...crypto.getRandomValues(new Uint8Array(6))].map(byte => SIGNS[byte % 32]).join('')}`;

export function buyTickets(session: string, seats: { seat: SeatId; price: number }[]): Ticket[] {
    const tickets = seats.map(({ seat, price }) => ({ code: newCode('T'), session, seat, price }));
    set({ tickets: [...tickets, ...state.tickets] });
    return tickets;
}
export const restoreTicket = (ticket: Ticket) => set({ tickets: [ticket, ...state.tickets] });
export const returnTicket = (code: string) => set({ tickets: state.tickets.filter(ticket => ticket.code !== code) });

export const setCount = (key: string, count: number) => {
    const { [key]: _, ...rest } = state.cart;
    set({ cart: count > 0 ? { ...rest, [key]: Math.min(count, 20) } : rest });
};
export function placeOrder(total: number): Order {
    const order = { code: newCode('S'), cart: state.cart, total };
    set({ orders: [order, ...state.orders], cart: {} });
    return order;
}
export const restoreOrder = (order: Order) => set({ orders: [order, ...state.orders] });
export const cancelOrder = (code: string) => set({ orders: state.orders.filter(order => order.code !== code) });
