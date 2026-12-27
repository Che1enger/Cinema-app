/* Сайт открывается и без интернета: купленный билет нужен у входа в зал, где связь плохая. */

// Список файлов и версию подставляет сборка, см. vite.config.ts. Новая сборка — новый кеш, старый удаляется.
const FILES = __FILES__;
const CACHE = __CACHE__;

// Скрипт браузер просит с другими заголовками, чем мы при сохранении. Файл при этом тот же.
const saved = key => caches.match(key, { ignoreVary: true });

self.addEventListener('install', event => {
    event.waitUntil(
        caches
            .open(CACHE)
            .then(cache => cache.addAll(FILES))
            .then(() => self.skipWaiting()),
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
    if (request.method !== 'GET' || origin !== location.origin) return;

    // Все адреса сайта — одна и та же страница. Сначала свежая, без сети — сохранённая.
    if (request.mode === 'navigate') event.respondWith(fetch(request).catch(() => saved('/')));
    // Имя собранного файла меняется вместе с содержимым, поэтому сохранённый всегда верный. Остальное, например видео, идёт мимо кеша.
    else if (pathname.startsWith('/assets/')) event.respondWith(saved(request).then(copy => copy ?? fetch(request)));
});
