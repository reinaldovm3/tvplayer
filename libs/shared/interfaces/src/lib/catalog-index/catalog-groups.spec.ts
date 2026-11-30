import { classifyCatalogEntry as classify } from './catalog-identity';
import {
    compatibleCatalogGroup,
    resolveSparseCatalogGroups,
} from './catalog-groups';
import type { CatalogIndexInput } from '../../catalog-index';

const input: CatalogIndexInput = {
    sourceId: 'synthetic',
    providerId: 1,
    kind: 'movie',
    title: 'Synthetic Journey',
    rating: 7.5,
};
const row = (patch: Partial<CatalogIndexInput> = {}) =>
    classify({ ...input, ...patch });
const grouped = (...rows: ReturnType<typeof row>[]) =>
    new Set(resolveSparseCatalogGroups(rows).values()).size;

describe('additional rating groups and portable correction barriers', () => {
    it('groups different artwork and technical tags without inventing dubbed language', () => {
        const a = row({ corroboration: 'art-a' });
        const b = row({
            providerId: 2,
            title: 'Synthetic Journey [L][4K]',
            corroboration: 'art-b',
        });
        expect(a.matchKey).not.toBe(b.matchKey);
        expect(grouped(a, b)).toBe(1);
        expect(a.language).toBe('unknown');
        expect(b.language).toBe('subtitled');
    });
    it.each([null, undefined, 0, -1, 10.1, NaN, Infinity])(
        'rejects invalid rating %s',
        (rating) => {
            expect(
                grouped(row({ rating }), row({ rating, providerId: 2 }))
            ).toBe(2);
        }
    );
    it.each([
        { sourceId: 'other' },
        { kind: 'series' as const },
        { rating: 8 },
        { title: 'Synthetic Journey [DVR]' },
        { year: 2024 },
        { tmdbId: 77 },
        { originalTitle: 'Synthetic Original' },
    ])('does not bridge different evidence %j', (patch) => {
        const a = row(),
            b = row({ providerId: 2, ...patch });
        expect(grouped(a, b)).toBe(2);
    });
    it('retains previous safe cross-source artwork matching and cannot bridge known years', () => {
        const a = row({ corroboration: 'shared' });
        const b = row({
            providerId: 2,
            corroboration: 'shared',
            sourceId: 'other',
        });
        const c = row({
            providerId: 3,
            corroboration: 'different',
            sourceId: 'other',
        });
        expect(grouped(a, b, c)).toBe(1);
        expect(
            grouped(
                a,
                b,
                c,
                row({ providerId: 4, year: 2023 }),
                row({ providerId: 5, year: 2024 })
            )
        ).toBe(3);
    });
    it('manual grouping ignores ratings but retains strict metadata barriers', () => {
        expect(
            compatibleCatalogGroup([
                row(),
                row({ providerId: 2, rating: null }),
            ])
        ).toBe(true);
        expect(
            compatibleCatalogGroup([row(), row({ providerId: 2, year: 2024 })])
        ).toBe(false);
        expect(
            compatibleCatalogGroup([
                row(),
                row({ providerId: 2, title: 'Synthetic Journey [DVR]' }),
            ])
        ).toBe(false);
    });
});
