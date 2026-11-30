import { classifyCatalogEntry as classify } from './catalog-identity';
import { parseCatalogTitle } from './catalog-title';
import type { CatalogIndexInput } from '../../catalog-index';

const base: CatalogIndexInput = {
    sourceId: 'source-a',
    providerId: 1,
    kind: 'movie',
    title: 'Synthetic Journey (2024) [DUB][1080P]',
};
const key = (patch: Partial<CatalogIndexInput> = {}) =>
    classify({ ...base, ...patch }).matchKey;

describe('portable catalog identity', () => {
    it('groups sparse exact titles only with convergent adapter evidence, preserving ambiguity and language', () => {
        const a = {
            ...base,
            title: 'Synthetic Journey',
            corroboration: 'synthetic-art-rating-digest',
        };
        const b = { ...a, providerId: 2, title: 'Synthetic Journey [L]' };
        expect(classify(a).matchKey).toBe(classify(b).matchKey);
        expect(classify(a).language).toBe('unknown');
        expect(classify(b).language).toBe('subtitled');
        for (const patch of [
            { corroboration: 'other' },
            { year: 2024 },
            { kind: 'series' as const },
            { title: 'Another Journey' },
            { originalTitle: 'Another Original' },
        ])
            expect(classify({ ...b, ...patch }).matchKey).not.toBe(
                classify(a).matchKey
            );
        expect(classify({ ...a, corroboration: undefined }).matchKey).not.toBe(
            classify({ ...b, corroboration: undefined }).matchKey
        );
    });
    it('groups exact title/year versions across sources without changing input', () => {
        const before = { ...base };
        expect(key()).toBe(
            key({
                sourceId: 'source-b',
                providerId: 8,
                title: 'Synthetic Journey (2024)[L][4K][DV][HDR]',
            })
        );
        expect(base).toEqual(before);
        expect(classify(base).versionKey).not.toBe(
            classify({ ...base, sourceId: 'source-b' }).versionKey
        );
    });
    it('uses typed TMDB evidence across translated titles', () => {
        expect(key({ tmdbId: 12 })).toBe(
            key({ tmdbId: 12, title: 'Viagem Sintética [L]', year: 2024 })
        );
        expect(key({ tmdbId: 12 })).not.toBe(
            key({ tmdbId: 12, kind: 'series' })
        );
    });
    it.each([
        { tmdbId: 99 },
        { year: 2023 },
        { title: 'Synthetic Journeys (2024)' },
        { title: 'Synthetic Journey (2025)' },
        { title: 'Synthetic Journey' },
        { title: 'Synthetic Journey (2024) [DVR]' },
        { title: 'Synthetic Journey (2024) [Extended]' },
    ])(
        'keeps missing/conflicting/approximate evidence independent: %j',
        (patch) => {
            expect(key()).not.toBe(key(patch));
        }
    );
    it('does not bridge conflicting TMDB identities through a sparse row', () => {
        expect(
            new Set([key({ tmdbId: 7 }), key(), key({ tmdbId: 8 })]).size
        ).toBe(3);
    });
    it('rejects conflicting originals even when the supplied TMDB ID agrees', () => {
        expect(
            key({ tmdbId: 7, originalTitle: 'Synthetic Original A' })
        ).not.toBe(key({ tmdbId: 7, originalTitle: 'Synthetic Original B' }));
    });
    it('preserves additional explicit edition qualifiers under the same TMDB ID', () => {
        expect(key({ tmdbId: 7 })).not.toBe(
            key({ tmdbId: 7, title: 'Synthetic Journey Final Cut (2024)' })
        );
    });
    it('requires a known year for title-only matches', () => {
        expect(key({ title: 'Synthetic Journey' })).not.toBe(
            key({ title: 'Synthetic Journey', providerId: 2 })
        );
    });
    it('uses an exact original title/year when available', () => {
        expect(key({ originalTitle: 'Synthetic Original' })).toBe(
            key({
                title: 'Viagem Sintética',
                originalTitle: 'Synthetic Original',
                year: 2024,
            })
        );
    });
    it('does not unite explicit editions even when TMDB is identical', () => {
        expect(key({ tmdbId: 7 })).not.toBe(
            key({
                tmdbId: 7,
                title: "Synthetic Journey Director's Cut (2024) [4K]",
            })
        );
    });
    it('does not use conflicting years as grouping evidence', () => {
        expect(classify({ ...base, year: 2025 }).ambiguous).toBe(true);
        expect(key({ year: 2025 })).not.toBe(
            key({ year: 2025, providerId: 2 })
        );
    });
    it.each([0, -1, NaN, Infinity, 1.5])(
        'ignores invalid TMDB evidence %s',
        (tmdbId) => {
            expect(classify({ ...base, tmdbId }).tmdbId).toBeNull();
        }
    );
    it('parses contiguous tags, including the approved [L], as claims only', () => {
        expect(
            parseCatalogTitle('Synthetic (2024)[L][4K][DV][HDR]')
        ).toMatchObject({
            title: 'synthetic',
            year: 2024,
            language: 'subtitled',
            quality: 2160,
            dynamicRange: ['DV', 'HDR'],
        });
    });
    it('does not infer dubbed language, unknown DVR, or conflicting quality/language', () => {
        expect(parseCatalogTitle('Synthetic DVR')).toMatchObject({
            title: 'synthetic dvr',
            language: 'unknown',
            quality: null,
        });
        expect(parseCatalogTitle('Synthetic [DVR][HDR]')).toMatchObject({
            title: 'synthetic [dvr]',
            dynamicRange: ['HDR'],
        });
        expect(parseCatalogTitle('Synthetic [L][DUB][720P][4K]')).toMatchObject(
            { language: 'unknown', quality: null }
        );
    });
    it('does not strip markers inside titles, bare DV words or a title made of digits', () => {
        expect(parseCatalogTitle('Synthetic [L] Journey').title).toBe(
            'synthetic [l] journey'
        );
        expect(parseCatalogTitle('Synthetic DV').title).toBe('synthetic dv');
        expect(parseCatalogTitle('1984').title).toBe('1984');
    });
});

describe('independent version attributes', () => {
    const entry = (title: string, categoryName?: string) =>
        classify({
            sourceId: 'synthetic',
            providerId: 1,
            kind: 'movie',
            title,
            categoryName,
        });

    it('uses category evidence only for attributes absent from the title', () => {
        expect(
            entry('Synthetic Film (FHD / HDR)', 'Filmes Legendados 4K')
        ).toMatchObject({
            title: 'synthetic film',
            language: 'subtitled',
            quality: 1080,
            dynamicRange: ['HDR'],
        });
        expect(
            entry('Synthetic Film [DUB]', 'Filmes Legendados 4K')
        ).toMatchObject({
            language: 'dubbed',
            quality: 2160,
            dynamicRange: [],
        });
        expect(entry('Synthetic Film', 'Filmes')).toMatchObject({
            language: 'unknown',
            quality: null,
        });
    });

    it('does not overwrite contradictory explicit title markers or strip edition tags', () => {
        expect(
            entry('Synthetic Film [DUB / L] [FHD / 4K]', 'Filmes Legendados 4K')
        ).toMatchObject({ language: 'unknown', quality: null });
        expect(entry('Synthetic Film (Extended) [L / 4K]')).toMatchObject({
            title: 'synthetic film (extended)',
            edition: '(extended)',
            language: 'subtitled',
        });
    });
});
