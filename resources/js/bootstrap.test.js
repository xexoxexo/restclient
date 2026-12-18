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

describe('bootstrap.js', () => {
    beforeEach(() => {
        vi.resetModules();
        delete window.axios;
    });

    it('mengatur window.axios dan header X-Requested-With', async () => {
        await import('./bootstrap.js');
        expect(window.axios).toBeDefined();
        expect(window.axios.defaults.headers.common['X-Requested-With']).toBe('XMLHttpRequest');
    });
});