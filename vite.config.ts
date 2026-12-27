import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

const LATIN = /geist(-mono)?-latin-wght/;

/** Шрифты начинают грузиться вместе со страницей, а sw.js получает список всего, что нужно без интернета. */
function offline(): Plugin {
    return {
        name: 'offline',
        apply: 'build',
        transformIndexHtml: {
            order: 'post',
            handler: (_, { bundle = {} }) =>
                Object.keys(bundle)
                    .filter(name => LATIN.test(name))
                    .map(name => ({ tag: 'link', attrs: { rel: 'preload', href: `/${name}`, as: 'font', type: 'font/woff2', crossorigin: '' }, injectTo: 'head' as const })),
        },
        generateBundle: {
            order: 'post',
            handler(_, bundle) {
                const built = Object.keys(bundle).filter(name => name.startsWith('assets/') && (!name.endsWith('.woff2') || LATIN.test(name)));
                const files = JSON.stringify(['/', '/favicon.svg', ...built.map(name => `/${name}`)]);
                const cache = `cinema-${createHash('sha256').update(files).digest('hex').slice(0, 8)}`;
                const source = readFileSync('src/sw.js', 'utf8').replace('__FILES__', files).replace('__CACHE__', `'${cache}'`);
                this.emitFile({ type: 'asset', fileName: 'sw.js', source });
            },
        },
    };
}

export default defineConfig({
    plugins: [react(), offline()],
    build: {
        target: 'es2022',
        assetsInlineLimit: file => file.includes('tape-'),
        rolldownOptions: {
            output: {
                // React и роутер меняются редко: после обновления сайта их не скачивают заново.
                codeSplitting: { groups: [{ name: 'vendor', test: /node_modules.*\.m?js$/ }] },
            },
        },
    },
});
