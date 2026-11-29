import { XtreamSerieEpisode } from '@iptvnator/shared/interfaces';
import { mergeEpisodesWithTmdb } from './tmdb-episode-merge';
import { TmdbEpisode } from './tmdb.types';

function providerEpisode(
    overrides: Partial<XtreamSerieEpisode> = {}
): XtreamSerieEpisode {
    return {
        id: '1001',
        episode_num: 4,
        title: 'Episode 4',
        container_extension: 'mp4',
        info: [],
        custom_sid: '',
        added: '',
        season: 1,
        direct_source: '',
        ...overrides,
    };
}

const tmdbEpisode: TmdbEpisode = {
    episode_number: 4,
    season_number: 1,
    name: 'The Female of the Species',
    overview: 'TMDB episode overview',
    still_path: '/still.jpg',
    air_date: '2019-08-16',
    vote_average: 8.1,
    vote_count: 500,
};

describe('mergeEpisodesWithTmdb', () => {
    it('uses request season evidence for TMDB rows without a season field', () => {
        const episode = providerEpisode();
        const row = { ...tmdbEpisode, season_number: undefined };
        expect(mergeEpisodesWithTmdb([episode], [row], 2)[0].title).toBe(
            tmdbEpisode.name
        );
        expect(mergeEpisodesWithTmdb([episode], [row])[0]).toBe(episode);
    });
    it('does not choose an arbitrary duplicate episode number', () => {
        const episode = providerEpisode();
        expect(
            mergeEpisodesWithTmdb(
                [episode],
                [
                    tmdbEpisode,
                    { ...tmdbEpisode, name: 'Outro episódio sintético' },
                ]
            )[0]
        ).toBe(episode);
    });

    it('does not attach another season metadata to an episode', () => {
        const episode = providerEpisode();
        expect(
            mergeEpisodesWithTmdb(
                [episode],
                [{ ...tmdbEpisode, season_number: 2 }]
            )[0]
        ).toBe(episode);
    });

    it('preserves stream identity and the provider object when enriching', () => {
        const episode = providerEpisode({
            direct_source: 'https://media.example.test/episode.mp4',
        });
        const before = structuredClone(episode);
        const [merged] = mergeEpisodesWithTmdb([episode], [tmdbEpisode]);
        expect(episode).toEqual(before);
        expect(merged).toMatchObject({
            id: before.id,
            season: before.season,
            episode_num: before.episode_num,
            direct_source: before.direct_source,
        });
    });

    it('honors an explicitly resolved season without changing provider numbering', () => {
        const episode = providerEpisode();
        const [merged] = mergeEpisodesWithTmdb(
            [episode],
            [{ ...tmdbEpisode, season_number: 2 }],
            2
        );
        expect(merged.title).toBe(tmdbEpisode.name);
        expect(merged.season).toBe(1);
        expect(merged.id).toBe(episode.id);
    });

    it('keeps unknown season and missing episode number untouched', () => {
        for (const episode of [
            providerEpisode({ seasonUnknown: true }),
            providerEpisode({ episode_num: 0 }),
        ]) {
            expect(mergeEpisodesWithTmdb([episode], [tmdbEpisode])[0]).toBe(
                episode
            );
        }
    });

    it('selects the matching season even when episode numbers repeat across seasons', () => {
        const [merged] = mergeEpisodesWithTmdb(
            [providerEpisode()],
            [
                tmdbEpisode,
                {
                    ...tmdbEpisode,
                    season_number: 2,
                    name: 'Outra temporada sintética',
                },
            ]
        );
        expect(merged.title).toBe(tmdbEpisode.name);
    });
    it('replaces generic titles and fills editorial fields', () => {
        const [merged] = mergeEpisodesWithTmdb(
            [providerEpisode()],
            [tmdbEpisode]
        );

        expect(merged.title).toBe('The Female of the Species');
        const info = merged.info as Exclude<
            XtreamSerieEpisode['info'],
            unknown[]
        >;
        expect(info.plot).toBe('TMDB episode overview');
        expect(info.movie_image).toBe(
            'https://image.tmdb.org/t/p/w300/still.jpg'
        );
        expect(info.releasedate).toBe('2019-08-16');
        expect(info.rating).toBe(8.1);
    });

    it('recognizes localized and SxxEyy generic titles', () => {
        const cases = ['Серия 4', 'S01E04', '4', ''];
        for (const title of cases) {
            const [merged] = mergeEpisodesWithTmdb(
                [providerEpisode({ title })],
                [tmdbEpisode]
            );
            expect(merged.title).toBe('The Female of the Species');
        }
    });

    it('keeps a meaningful provider title', () => {
        const [merged] = mergeEpisodesWithTmdb(
            [providerEpisode({ title: 'Особый эпизод — финал' })],
            [tmdbEpisode]
        );
        expect(merged.title).toBe('Особый эпизод — финал');
    });

    it('keeps provider info fields that TMDB should not overwrite', () => {
        const [merged] = mergeEpisodesWithTmdb(
            [
                providerEpisode({
                    info: {
                        releasedate: '2019-01-01',
                        rating: 6,
                        duration: '00:55:00',
                        duration_secs: 3300,
                    },
                }),
            ],
            [tmdbEpisode]
        );

        const info = merged.info as Exclude<
            XtreamSerieEpisode['info'],
            unknown[]
        >;
        expect(info.releasedate).toBe('2019-01-01');
        expect(info.rating).toBe(6);
        expect(info.duration).toBe('00:55:00');
        expect(info.duration_secs).toBe(3300);
    });

    it('fills a missing runtime from TMDB but keeps a provider runtime', () => {
        const withRuntime = { ...tmdbEpisode, runtime: 46 };
        const [filled] = mergeEpisodesWithTmdb(
            [providerEpisode()],
            [withRuntime]
        );
        const [zeroString] = mergeEpisodesWithTmdb(
            [providerEpisode({ info: { duration: '00:00:00' } as never })],
            [withRuntime]
        );
        const [kept] = mergeEpisodesWithTmdb(
            [providerEpisode({ info: { duration_secs: 2520 } as never })],
            [withRuntime]
        );
        const [noTmdbRuntime] = mergeEpisodesWithTmdb(
            [providerEpisode()],
            [{ ...tmdbEpisode, runtime: null }]
        );

        expect(filled.info).toMatchObject({ duration_secs: 2760 });
        expect(zeroString.info).toMatchObject({ duration_secs: 2760 });
        expect(kept.info).toMatchObject({ duration_secs: 2520 });
        expect(noTmdbRuntime.info).not.toHaveProperty('duration_secs');
    });

    it('passes through episodes without a TMDB counterpart', () => {
        const episode = providerEpisode({ episode_num: 99 });
        const [merged] = mergeEpisodesWithTmdb([episode], [tmdbEpisode]);
        expect(merged).toBe(episode);
    });

    it('returns a copy when TMDB has no episodes', () => {
        const episodes = [providerEpisode()];
        const merged = mergeEpisodesWithTmdb(episodes, []);
        expect(merged).toEqual(episodes);
        expect(merged).not.toBe(episodes);
    });
});
