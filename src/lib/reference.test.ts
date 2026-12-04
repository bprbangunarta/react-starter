import { describe, expect, it } from 'vitest';
import { createReference } from '@/lib/reference';

describe('createReference', () => {
    it('is ERR, the local date and time, and four characters', () => {
        expect(createReference(new Date(2026, 11, 4, 9, 5, 7))).toMatch(/^ERR-20261204-090507-[0-9A-Z]{4}$/);
    });

    it('differs between two calls in the same second (almost always)', () => {
        const now = new Date(2026, 0, 1, 0, 0, 0);
        const codes = new Set(Array.from({ length: 20 }, () => createReference(now)));

        expect(codes.size).toBeGreaterThan(15);
    });
});
