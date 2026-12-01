import type {
    ExternalPlayerName,
    ExternalPlayerSession,
    PlaybackPositionData,
    XtreamSerieEpisode,
} from '@iptvnator/shared/interfaces';
import type { SerialDetailsEpisodeChoiceService } from './serial-details-episode-choice.service';
import type { SerialDetailsVariantView } from './serial-details-variant-view';
import type { SerialDetailsVariantsService } from './serial-details-variants.service';

export interface SerialEpisodeRequestHost {
    readonly choice: SerialDetailsEpisodeChoiceService | null;
    readonly variants: SerialDetailsVariantsService | null;
    readonly view: () => SerialDetailsVariantView;
    readonly positions: () => ReadonlyMap<number, PlaybackPositionData>;
    readonly pageToken: () => string;
    readonly play: (
        episode: XtreamSerieEpisode,
        player?: ExternalPlayerName,
        fromStart?: boolean,
        startTime?: number
    ) => Promise<ExternalPlayerSession | void> | void;
}

/**
 * Routes an episode request through the version choice. An episode with one
 * version plays at once, in the same turn as before.
 */
export class SerialDetailsEpisodeRequests {
    private choosing = false;

    constructor(private readonly host: SerialEpisodeRequestHost) {}

    async request(
        episode: XtreamSerieEpisode,
        options: {
            playingSeriesId?: number;
            player?: ExternalPlayerName;
            fromStart?: boolean;
        }
    ): Promise<ExternalPlayerSession | void> {
        const { player, playingSeriesId, fromStart = false } = options;
        const versions = this.host.view().versionsOf(Number(episode.id));
        if (!this.host.choice || versions.length < 2) {
            return this.host.play(episode, player, fromStart);
        }
        if (this.choosing) return;
        this.choosing = true;
        const token = this.host.pageToken();
        try {
            const chosen = await this.host.choice.choose({
                versions,
                playingSeriesId,
                fromStart,
                positions: this.host.positions(),
                stillCurrent: () => this.host.pageToken() === token,
            });
            if (!chosen) return;
            this.host.variants?.pick(Number(chosen.episode.id));
            return await this.host.play(
                chosen.episode,
                player,
                chosen.fromStart,
                chosen.startTime
            );
        } finally {
            this.choosing = false;
        }
    }
}
