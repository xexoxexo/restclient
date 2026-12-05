import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
       laravel({
    input: [
        'resources/css/explorer.css',
        'resources/js/app.js',
        'resources/js/explorer.js',
        'resources/js/dynamic-auth.js',
        'resources/js/bootstrap.js',
    ],
    refresh: true,

        }),
        tailwindcss(),
    ],
});
