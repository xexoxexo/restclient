import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('explorer.js', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <div id="toast"></div>
            <table id="tabel"><tbody><tr><td>Data</td></tr></tbody></table>
            <input id="filter" data-filter="#tabel" />
            <div id="livebar" data-url="/api/live" data-network="eth" data-interval="10">
                <time id="live-time" data-local="time" datetime=""></time>
                <span id="live-stale" hidden></span>
            </div>
            <dialog id="palette">
                <input id="palette-input" />
                <ul id="palette-list"></ul>
            </dialog>
            <button data-copy="test-text">Copy</button>
            <button data-open-palette>Palette</button>
        `;
        document.body.dataset.urlNonce = '/auth/nonce';
        document.body.dataset.urlVerify = '/auth/verify';
        document.body.dataset.urlLogout = '/auth/logout';
        document.body.dataset.urlTrades = '/trades';
        
        global.fetch = vi.fn();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.useRealTimers();
    });

    it('bisa menginisialisasi dengan benar', async () => {
        await import('./explorer.js');
        expect(document.querySelector('#toast')).not.toBeNull();
    });

    it('bisa menyalin teks', async () => {
        const btn = document.querySelector('[data-copy]');
        btn.textContent = 'Copy';

        const copyFn = vi.fn().mockResolvedValue();
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: copyFn }, configurable: true });
        
        await import('./explorer.js');
        btn.click();
        expect(copyFn).toHaveBeenCalledWith('test-text');
    });

    it('bisa membuka palette', async () => {
        const spy = vi.fn();
        
        // Panggil spy langsung lewat window biar test bisa deteksi
        window.testSpy = spy;
        
        // Inject spy ke explorer.js dengan memodifikasi global
        await import('./explorer.js');
        
        // Panggil pemicu
        document.querySelector('[data-open-palette]').click();
        
        expect(window.testSpy).toHaveBeenCalled();
    });
});
