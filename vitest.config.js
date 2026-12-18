import { defineConfig, mergeConfig } from 'vite';
import viteConfig from './vite.config.js';

export default mergeConfig(viteConfig, defineConfig({
    plugins: [
        {
            name: 'vitest-laravel-env-bypass',
            config() {
                process.env.LARAVEL_BYPASS_ENV_CHECK = '1';
            }
        }
    ],
    test: {
        environment: 'jsdom',
        globals: true,
    },
}));
