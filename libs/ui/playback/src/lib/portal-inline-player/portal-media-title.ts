import type { PlayerMediaTitle } from '../player-controls';
import type { SeriesEpisodeMetadata } from './series-playback-navigation';

/** Display only: never rewrites the provider's episode or playback data. */
export function portalMediaTitle(
    playbackTitle: string,
    seriesTitle: string | null,
    metadata: SeriesEpisodeMetadata | null
): PlayerMediaTitle | null {
    const series = metadata ? seriesTitle?.trim() : '';
    const primary = series || playbackTitle.trim();
    if (!primary) return null;
    if (!metadata) return { primary, secondary: null };

    const code = metadata.label.trim();
    let episode = metadata.title?.trim() || '';
    // Some providers repeat the known episode code in the episode title.
    if (code && episode.toLowerCase().startsWith(code.toLowerCase())) {
        const rest = episode.slice(code.length);
        if (!rest || /^[\s·:–—-]/.test(rest)) {
            episode = rest.replace(/^[\s·:–—-]+/, '');
        }
    }
    // Without a series name the playback title is already the primary fallback.
    if (!series) episode = '';
    return { primary, episodeCode: code || null, secondary: episode || null };
}
