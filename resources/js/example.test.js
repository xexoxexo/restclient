import { describe, it, expect } from 'vitest';

describe('restclientlar frontend sanity', () => {
    it('normalizes address casing', () => {
        const addr = '0xAbCd1234';
        expect(addr.toLowerCase()).toBe('0xabcd1234');
    });
});