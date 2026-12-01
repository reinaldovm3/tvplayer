import {
    classifyCatalogEntry,
    type CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';
export function syntheticVersion(id = 11): CatalogWork {
    return {
        id,
        xtream_id: id,
        source_id: 'a',
        source_name: 'Synthetic A',
        category_id: 1,
        title: 'Synthetic Journey [L][1080P]',
        poster_url: null,
        rating: null,
        added: null,
        work_id: 'synthetic-work',
        versionCount: 2,
        traits: [],
        evidence: classifyCatalogEntry({
            sourceId: 'a',
            providerId: id,
            kind: 'movie',
            title: 'Synthetic Journey [L][1080P]',
            year: 2024,
        }),
    };
}
