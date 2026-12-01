import {
    catalogResumeCompatible,
    matchCatalogEpisodeVersion,
    unifyCatalogEpisodes,
    type CatalogEpisodeTraits,
} from './catalog-episodes';

const episode = (id: number, season: number, episode_num: number) => ({
    id,
    season,
    episode_num,
});
const ids = (list: { id: number }[]) => list.map((item) => item.id);

describe('portable episode unification', () => {
    const primary = {
        seriesId: 1,
        episodes: { '1': [episode(11, 1, 1), episode(13, 1, 3)] },
    };
    const sibling = {
        seriesId: 2,
        episodes: {
            '1': [episode(21, 1, 1), episode(22, 1, 2)],
            '2': [episode(23, 2, 1)],
        },
    };

    it('merges by season/episode and adds entries only a sibling has, in order', () => {
        const result = unifyCatalogEpisodes([primary, sibling]);
        expect(ids(result.episodes['1'])).toEqual([11, 22, 13]);
        expect(ids(result.episodes['2'])).toEqual([23]);
        expect(result.options.get(21)?.map((o) => o.seriesId)).toEqual([1, 2]);
        expect(result.options.get(13)).toHaveLength(1);
        expect(result.owners.get(22)).toBe(2);
    });

    it('represents an entry with the preferred version', () => {
        const result = unifyCatalogEpisodes([primary, sibling], (id) =>
            id === 21 ? 1 : 0
        );
        expect(ids(result.episodes['1'])).toEqual([21, 22, 13]);
    });

    it('keeps ambiguous primary entries and never merges ambiguous identities', () => {
        const result = unifyCatalogEpisodes([
            {
                seriesId: 1,
                episodes: { '1': [episode(11, 1, 1), episode(12, 1, 1)] },
            },
            {
                seriesId: 2,
                episodes: {
                    '1': [
                        episode(24, 1, 0),
                        { ...episode(25, 1, 4), seasonUnknown: true },
                        episode(26, 2, 5),
                    ],
                },
            },
        ]);
        expect(ids(result.episodes['1'])).toEqual([11, 12]);
        expect(Object.keys(result.episodes)).toEqual(['1']);
        expect(result.options.size).toBe(0);
    });

    it('does not treat a reused provider episode ID as another version', () => {
        const result = unifyCatalogEpisodes([
            primary,
            { seriesId: 2, episodes: { '1': [episode(11, 1, 1)] } },
        ]);
        expect(result.options.get(11)).toHaveLength(1);
        expect(result.owners.get(11)).toBe(1);
    });

    it('keeps the version, else needs exactly one match with known traits', () => {
        const hd: CatalogEpisodeTraits = {
            language: 'subtitled',
            quality: 1080,
            dynamicRange: [],
        };
        const traits: Record<number, CatalogEpisodeTraits> = {
            1: hd,
            2: { ...hd },
            3: { ...hd, language: 'dubbed' },
            4: { ...hd, language: 'unknown' },
            5: { ...hd, language: 'unknown' },
            6: { ...hd },
        };
        const match = (options: number[], current: number) =>
            matchCatalogEpisodeVersion(
                options.map((seriesId) => ({ seriesId })),
                current,
                (id) => traits[id]
            )?.seriesId ?? null;
        expect(match([1, 3], 1)).toBe(1);
        expect(match([2, 3], 1)).toBe(2);
        expect(match([3], 1)).toBeNull();
        expect(match([2, 6], 1)).toBeNull();
        // Unknown is not evidence of equivalence, and never means dubbed.
        expect(match([5, 3], 4)).toBeNull();
    });

    it('requires both durations to agree before offering a resume', () => {
        expect(catalogResumeCompatible(2600, 2604)).toBe(true);
        expect(catalogResumeCompatible(2600, 2630)).toBe(false);
        expect(catalogResumeCompatible(undefined, 2600)).toBe(false);
        expect(catalogResumeCompatible(0, 0)).toBe(false);
    });
});
