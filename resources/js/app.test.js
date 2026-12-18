// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('axios', () => ({
    default: {
        defaults: {
            headers: {
                common: {},
            },
        },
    },
}));

describe('app.js', () => {
    beforeEach(() => {
        vi.resetModules();
        delete window.axios;
    });

    it('meng-import bootstrap dan menyiapkan window.axios', async () => {
        await import('./app.js');
        expect(window.axios).toBeDefined();
        expect(window.axios.defaults.headers.common['X-Requested-With']).toBe('XMLHttpRequest');
    });
});