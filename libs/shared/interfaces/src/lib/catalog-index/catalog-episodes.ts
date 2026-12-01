import type { CatalogIndexEvidence } from '../../catalog-index';

/** Portable episode unification. No addresses, progress or platform APIs. */
export interface CatalogEpisodeLike {
    id: string | number;
    season: number;
    episode_num: number;
    seasonUnknown?: boolean;
}

export type CatalogEpisodeTraits = Pick<
    CatalogIndexEvidence,
    'language' | 'quality' | 'dynamicRange'
>;

/** One series variant of a grouped work, with its own provider episode list. */
export interface CatalogSeriesVariant<E extends CatalogEpisodeLike> {
    seriesId: number;
    episodes: Record<string, E[]> | null | undefined;
}

export interface CatalogEpisodeOption<E extends CatalogEpisodeLike> {
    seriesId: number;
    episode: E;
}

export interface CatalogUnifiedEpisodes<E extends CatalogEpisodeLike> {
    episodes: Record<string, E[]>;
    /** Every version of a unified entry, addressed by any of its episode IDs. */
    options: Map<number, CatalogEpisodeOption<E>[]>;
    /** Owning series of every episode ID that took part. */
    owners: Map<number, number>;
}

function identity(episode: CatalogEpisodeLike, seasonKey: string) {
    const season = Number(episode.season);
    const number = Number(episode.episode_num);
    return !episode.seasonUnknown &&
        Number.isSafeInteger(season) &&
        season > 0 &&
        Number(seasonKey) === season &&
        Number.isSafeInteger(number) &&
        number > 0
        ? `${season}:${number}`
        : null;
}

/** Entries whose season/episode identity is valid and unique inside the variant. */
function reliableEpisodes<E extends CatalogEpisodeLike>(
    variant: CatalogSeriesVariant<E>
) {
    const found = new Map<string, E>();
    const repeated = new Set<string>();
    for (const [seasonKey, list] of Object.entries(variant.episodes ?? {})) {
        for (const episode of list ?? []) {
            const key = identity(episode, seasonKey);
            if (!key) continue;
            if (found.has(key)) repeated.add(key);
            else found.set(key, episode);
        }
    }
    for (const key of repeated) found.delete(key);
    return found;
}

/**
 * The first variant is the one on screen: all of its entries stay, ambiguous
 * ones unmerged. Other variants only contribute reliable identities; their
 * ambiguous entries stay reachable through the series version picker.
 *
 * `preferred` ranks the episode ID that represents a unified entry (the one
 * playing, then the most recently watched).
 */
export function unifyCatalogEpisodes<E extends CatalogEpisodeLike>(
    variants: readonly CatalogSeriesVariant<E>[],
    preferred: (episodeId: number) => number = () => 0
): CatalogUnifiedEpisodes<E> {
    const [primary, ...siblings] = variants;
    const owners = new Map<number, number>();
    const options = new Map<number, CatalogEpisodeOption<E>[]>();
    const entries = new Map<string, CatalogEpisodeOption<E>[]>();
    const episodes: Record<string, E[]> = {};
    if (!primary) return { episodes, options, owners };

    for (const list of Object.values(primary.episodes ?? {}))
        for (const episode of list ?? [])
            owners.set(Number(episode.id), primary.seriesId);

    for (const variant of [primary, ...siblings]) {
        for (const [key, episode] of reliableEpisodes(variant)) {
            const id = Number(episode.id);
            const owner = owners.get(id);
            // A provider reusing one episode ID cannot name two versions.
            if (owner !== undefined && owner !== variant.seriesId) continue;
            owners.set(id, variant.seriesId);
            const list = entries.get(key) ?? [];
            list.push({ seriesId: variant.seriesId, episode });
            entries.set(key, list);
        }
    }

    const represent = (list: CatalogEpisodeOption<E>[]) =>
        list.reduce((best, option) =>
            preferred(Number(option.episode.id)) >
            preferred(Number(best.episode.id))
                ? option
                : best
        ).episode;
    const placed = new Set<string>();
    for (const [seasonKey, list] of Object.entries(primary.episodes ?? {})) {
        episodes[seasonKey] = (list ?? []).map((episode) => {
            const key = identity(episode, seasonKey);
            const versions = key ? entries.get(key) : undefined;
            if (!key || !versions?.some((option) => option.episode === episode))
                return episode;
            placed.add(key);
            return represent(versions);
        });
    }
    const touched = new Set<string>();
    for (const [key, versions] of entries) {
        for (const option of versions)
            options.set(Number(option.episode.id), versions);
        if (placed.has(key)) continue;
        const episode = represent(versions);
        const seasonKey = String(Number(episode.season));
        (episodes[seasonKey] ??= []).push(episode);
        touched.add(seasonKey);
    }
    for (const seasonKey of touched)
        episodes[seasonKey].sort(
            (a, b) => Number(a.episode_num) - Number(b.episode_num)
        );
    return { episodes, options, owners };
}

/**
 * Next-episode choice within a session: the same series version, else exactly
 * one version with the same KNOWN language, quality and dynamic range. Null
 * asks the viewer; versions are never switched silently.
 */
export function matchCatalogEpisodeVersion<T extends { seriesId: number }>(
    options: readonly T[],
    currentSeriesId: number,
    traitsOf: (seriesId: number) => CatalogEpisodeTraits | undefined
): T | null {
    const same = options.find((option) => option.seriesId === currentSeriesId);
    if (same) return same;
    const current = traitsOf(currentSeriesId);
    if (!current || current.language === 'unknown' || !current.quality)
        return null;
    const range = [...current.dynamicRange].sort().join();
    const matches = options.filter((option) => {
        const traits = traitsOf(option.seriesId);
        return (
            traits?.language === current.language &&
            traits.quality === current.quality &&
            [...traits.dynamicRange].sort().join() === range
        );
    });
    return matches.length === 1 ? matches[0] : null;
}

/** Durations this close (seconds) are evidence of the same cut. */
export const CATALOG_RESUME_DURATION_TOLERANCE = 5;

export function catalogResumeCompatible(
    sourceDuration: number | null | undefined,
    targetDuration: number | null | undefined
): boolean {
    const source = Number(sourceDuration);
    const target = Number(targetDuration);
    return (
        source > 0 &&
        target > 0 &&
        Math.abs(source - target) <= CATALOG_RESUME_DURATION_TOLERANCE
    );
}
