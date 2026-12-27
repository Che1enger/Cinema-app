export interface Snack {
    id: string;
    name: string;
    image: string;
    /** Размеры с ценами. Один размер — выбирать нечего. */
    sizes: [label: string, price: number][];
}

export const SNACKS: Snack[] = [
    { id: 'popcorn', name: 'Popcorn', image: new URL('../assets/snacks/popcorn.svg', import.meta.url).href, sizes: [['S', 3], ['M', 4], ['L', 5]] },
    { id: 'caramel-popcorn', name: 'Caramel popcorn', image: new URL('../assets/snacks/caramel-popcorn.svg', import.meta.url).href, sizes: [['M', 5], ['L', 6]] },
    { id: 'cola', name: 'Cola', image: new URL('../assets/snacks/cola.svg', import.meta.url).href, sizes: [['S', 2], ['M', 3], ['L', 4]] },
    { id: 'nachos', name: 'Nachos', image: new URL('../assets/snacks/nachos.svg', import.meta.url).href, sizes: [['M', 5], ['L', 6]] },
    { id: 'ice-cream', name: 'Ice cream', image: new URL('../assets/snacks/ice-cream.svg', import.meta.url).href, sizes: [['', 3]] },
    { id: 'sundae', name: 'Sundae', image: new URL('../assets/snacks/sundae.svg', import.meta.url).href, sizes: [['', 4]] },
    { id: 'donut', name: 'Donut', image: new URL('../assets/snacks/donut.svg', import.meta.url).href, sizes: [['', 2]] },
    { id: 'popsicle', name: 'Popsicle', image: new URL('../assets/snacks/popsicle.svg', import.meta.url).href, sizes: [['', 2]] },
];

/** Корзина: «popcorn/M» → сколько штук. */
export type Cart = Record<string, number>;
export interface Line {
    key: string;
    snack: Snack;
    size: string;
    price: number;
    count: number;
}

export const lineKey = (snack: Snack, size: string) => `${snack.id}/${size}`;

export function cartLines(cart: Cart): Line[] {
    return SNACKS.flatMap(snack =>
        snack.sizes.flatMap(([size, price]) => {
            const key = lineKey(snack, size);
            return cart[key] ? [{ key, snack, size, price, count: cart[key] }] : [];
        }),
    );
}

/** Скидка 1 € на каждую пару «попкорн и кола». */
export function cartTotal(cart: Cart) {
    const lines = cartLines(cart);
    const count = (test: (id: string) => boolean) => lines.reduce((sum, line) => sum + (test(line.snack.id) ? line.count : 0), 0);
    const discount = Math.min(count(id => id.endsWith('popcorn')), count(id => id === 'cola'));
    const sum = lines.reduce((total, line) => total + line.price * line.count, 0);
    return { sum, discount, total: sum - discount, items: count(() => true) };
}
