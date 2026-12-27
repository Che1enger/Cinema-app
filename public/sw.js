/* Сайт открывается и без интернета: купленный билет нужен у входа в зал, где связь плохая. */

const CACHE = 'cinema-2';
const FILMS = ['john-wick-4', 'guardians-3', 'super-mario', 'suzume'].map(name => `/art/${name}.svg`);
const SNACKS = ['popcorn', 'caramel-popcorn', 'cola', 'nachos', 'ice-cream', 'sundae', 'donut', 'popsicle'].map(name => `/snacks/${name}.svg`);

const find = (text, pattern) => [...new Set(text.match(pattern))];
// Скрипт браузер просит с другими заголовками, чем мы при сохранении. Файл при этом тот же.
const saved = key => caches.match(key, { ignoreVary: true });

const save = async (key, response) => {
    if (response.ok) await (await caches.open(CACHE)).put(key, response.clone());
    return response;
};

self.addEventListener('install', event => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE);
            // Имена собранных файлов меняются с каждой версией, поэтому берём их из самой страницы.
            const page = await (await fetch('/', { cache: 'no-cache' })).text();
            const built = find(page, /\/assets\/[\w.-]+/g);
            const styles = await (await fetch(built.find(path => path.endsWith('.css')))).text();
            const fonts = find(styles, /\/assets\/[\w.-]+-latin-wght[\w.-]+/g);
            await cache.addAll(['/', '/icons.svg', '/favicon.svg', ...FILMS, ...SNACKS, ...built, ...fonts]);
            await self.skipWaiting();
        })(),
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        (async () => {
            for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
            await self.clients.claim();
        })(),
    );
});

self.addEventListener('fetch', event => {
    const { request } = event;
    const { origin, pathname } = new URL(request.url);
    // Видео идёт кусками, его браузер загружает сам.
    if (request.method !== 'GET' || origin !== location.origin || pathname.startsWith('/video/')) return;

    if (request.mode === 'navigate') {
        // Все адреса сайта — одна и та же страница. Сначала свежая, без сети — сохранённая.
        event.respondWith(fetch(request).then(response => save('/', response), () => saved('/')));
        return;
    }
    const isBuilt = pathname.startsWith('/assets/'); // имя файла меняется вместе с содержимым
    event.respondWith(
        saved(request).then(copy => {
            if (copy && isBuilt) return copy;
            const fresh = fetch(request).then(response => save(request, response));
            if (!copy) return fresh;
            fresh.catch(() => {});
            return copy;
        }),
    );
});
