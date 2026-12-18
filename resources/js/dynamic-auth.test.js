// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockClient = { token: null };
const mocks = {
    createDynamicClient: vi.fn(() => mockClient),
    addEvmExtension: vi.fn(),
    initializeClient: vi.fn(() => Promise.resolve()),
    logout: vi.fn(() => Promise.resolve()),
    getAvailableWalletProvidersData: vi.fn(() => []),
    connectAndVerifyWithWalletProvider: vi.fn(),
    sendEmailOTP: vi.fn(),
    verifyOTP: vi.fn(),
};

vi.mock('@dynamic-labs-sdk/client', () => mocks);
vi.mock('@dynamic-labs-sdk/evm', () => ({
    addEvmExtension: mocks.addEvmExtension,
}));

function flushPromises() {
    return new Promise((r) => setTimeout(r, 0));
}

function setupLoginDom(envId = 'env-123') {
    document.head.innerHTML = envId ? '<meta name="csrf-token" content="csrf-test">' : '';
    document.body.dataset.dynamicEnv = envId;
    document.body.dataset.urlLogin = '/auth/dynamic';
    document.body.innerHTML = `
        <dialog id="login-dialog"></dialog>
        <div id="login-wallets"></div>
        <form id="login-email">
            <input id="login-email-input" />
            <input id="login-code-input" hidden />
            <button id="login-email-btn" type="submit">Kirim kode</button>
        </form>
        <div id="login-msg"></div>
        <button type="button" data-close-login>Tutup</button>
    `;

    const dlg = document.getElementById('login-dialog');
    dlg.showModal = vi.fn(() => { dlg.open = true; });
    dlg.close = vi.fn(() => { dlg.open = false; });
}

describe('dynamic-auth.js', () => {
    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();
        vi.useFakeTimers();
        mockClient.token = null;
        delete window.BitqueryAuth;
        setupLoginDom();

        delete window.location;
        window.location = {
            origin: 'http://localhost',
            href: 'http://localhost/',
            reload: vi.fn(),
        };
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('tidak menginisialisasi jika dataset.dynamicEnv kosong', async () => {
        setupLoginDom('');
        await import('./dynamic-auth.js');
        expect(mocks.createDynamicClient).not.toHaveBeenCalled();
        expect(window.BitqueryAuth).toBeUndefined();
    });

    it('menangani open() saat sesi/token sudah ada (sukses redirect & gagal lalu signOut)', async () => {
        mockClient.token = 'tok-1';
        global.fetch = vi.fn()
            .mockResolvedValueOnce({ ok: true, json: async () => ({}) })
            .mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Sesi invalid' }) });

        await import('./dynamic-auth.js');

        await window.BitqueryAuth.open('/dashboard');
        expect(window.location.href).toBe('/dashboard');

        await window.BitqueryAuth.open();
        expect(mocks.logout).toHaveBeenCalledTimes(1);
    });

    it('merender daftar wallet (deduplikasi + icon), login sukses, cancel (4001), dan error biasa', async () => {
        mocks.getAvailableWalletProvidersData.mockReturnValue([
            { key: 'mm', groupKey: 'evm', metadata: { displayName: 'MetaMask', icon: 'mm.png' } },
            { key: 'mm-dup', groupKey: 'evm', metadata: { displayName: 'MetaMask Dup' } },
        ]);
        mocks.connectAndVerifyWithWalletProvider
            .mockResolvedValue()
            .mockRejectedValue({ code: 4001 })
            .mockRejectedValue(new Error('Wallet fail'));

        global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });

        await import('./dynamic-auth.js');
        await window.BitqueryAuth.open();

        const buttons = document.querySelectorAll('#login-wallets button.wallet-btn');
        expect(buttons.length).toBe(1);
        expect(buttons[0].querySelector('img')).not.toBeNull();

        // Sukses login wallet
        mockClient.token = 'tok-wallet';
        mocks.connectAndVerifyWithWalletProvider.mockResolvedValue();
        buttons[0].click();
        await vi.runAllTimersAsync();
        expect(window.location.reload).toHaveBeenCalledTimes(1);

        // User rejected (4001)
        mocks.connectAndVerifyWithWalletProvider.mockRejectedValue({ code: 4001 });
        buttons[0].click();
        await vi.runAllTimersAsync();
        expect(document.getElementById('login-msg').textContent).toContain('dibatalkan');

        // Error umum
        mocks.connectAndVerifyWithWalletProvider.mockRejectedValue(new Error('Wallet fail'));
        buttons[0].click();
        await vi.runAllTimersAsync();
        expect(document.getElementById('login-msg').textContent).toContain('Wallet fail');
    });

    it('menjalankan alur Email OTP 2 langkah, timeout token, dan error setelah OTP terkirim', async () => {
        mocks.sendEmailOTP.mockResolvedValue({ id: 'otp-1' });
        mocks.verifyOTP
            .mockRejectedValueOnce(new Error('Kode salah'))
            .mockResolvedValueOnce();

        await import('./dynamic-auth.js');
        await window.BitqueryAuth.open();

        const form = document.getElementById('login-email');
        const emailInput = document.getElementById('login-email-input');
        const codeInput = document.getElementById('login-code-input');

        // Langkah 1: kirim OTP
        emailInput.value = 'user@example.com';
        form.dispatchEvent(new Event('submit'));
        await vi.advanceTimersByTimeAsync(0);
        expect(emailInput.readOnly).toBe(true);
        expect(codeInput.hidden).toBe(false);

            // Langkah 2a: verify gagal
        codeInput.value = '000000';
        form.dispatchEvent(new Event('submit'));
        await vi.runAllTimersAsync();
        expect(document.getElementById('login-msg').textContent).toContain('Kode salah');
        expect(emailInput.readOnly).toBe(true);

        // Langkah 2b: verify sukses tapi token tidak pernah muncul (polling 30x)
        codeInput.value = '123456';
        form.dispatchEvent(new Event('submit'));
        await vi.advanceTimersByTimeAsync(3500);
        expect(document.getElementById('login-msg').textContent).toContain('Token login tidak tersedia');
    });

    it('menutup dialog saat klik backdrop atau tombol [data-close-login]', async () => {
        await import('./dynamic-auth.js');
        const dlg = document.getElementById('login-dialog');

        await window.BitqueryAuth.open();
        dlg.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(dlg.close).toHaveBeenCalledTimes(1);

        document.querySelector('[data-close-login]').click();
        expect(dlg.close).toHaveBeenCalledTimes(2);
    });
});