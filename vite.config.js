import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';

function vitestIifeCoveragePlugin() {
    return {
        name: 'vitest-iife-coverage',
        enforce: 'pre',
        transform(code, id) {
            if (!process.env.VITEST) return null;
            const cleanId = id.split('?')[0].replace(/\\/g, '/');
            if (!cleanId.endsWith('/resources/js/explorer.js')) return null;

            // Bungkus IIFE agar bisa di-import sebagai ESM tanpa mengubah isinya
            return {
                code: `${code}\nexport {};\n`,
                map: null,
            };
        },
    };
}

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
    test: {
        environment: 'jsdom',
        coverage: {
            provider: 'v8',
            include: ['resources/js/**/*.js'],
            exclude: [
                'resources/js/**/*.test.js',
                'resources/js/**/*.spec.js',
            ],
        },
    },
});