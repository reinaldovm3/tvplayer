import { portalMediaTitle } from './portal-media-title';

describe('portal media title composition', () => {
    const metadata = {
        label: 'S01E05',
        seasonNumber: 1,
        episodeNumber: 5,
        title: 'Synthetic episode',
    };
    it.each([
        'Synthetic episode',
        'S01E05 - Synthetic episode',
        'S01E05 · Synthetic episode',
    ])(
        'composes the series and episode once from %s without changing raw data',
        (title) => {
            const raw = Object.freeze({ ...metadata, title });
            expect(portalMediaTitle(title, 'Synthetic series', raw)).toEqual({
                primary: 'Synthetic series',
                episodeCode: 'S01E05',
                secondary: 'Synthetic episode',
            });
            expect(raw.title).toBe(title);
        }
    );
    it.each([undefined, '', '   ', 'S01E05'])(
        'keeps only the code when the episode title is unavailable (%s)',
        (title) => {
            expect(
                portalMediaTitle('Raw playback', 'Synthetic series', {
                    ...metadata,
                    title,
                })
            ).toEqual({
                primary: 'Synthetic series',
                episodeCode: 'S01E05',
                secondary: null,
            });
        }
    );
    it('preserves meaningful title text and unrelated codes', () => {
        expect(
            portalMediaTitle('Raw', 'Synthetic series', {
                ...metadata,
                title: 'S01E050 - Another title',
            })?.secondary
        ).toBe('S01E050 - Another title');
    });
    it.each([null, '   '])(
        'uses the playback fallback without repeating its title (%s)',
        (series) => {
            expect(portalMediaTitle(metadata.title, series, metadata)).toEqual({
                primary: metadata.title,
                episodeCode: 'S01E05',
                secondary: null,
            });
        }
    );
    it('preserves movie/live and missing primary fallbacks', () => {
        expect(
            portalMediaTitle('Synthetic movie', 'Ignored series', null)
        ).toEqual({ primary: 'Synthetic movie', secondary: null });
        expect(portalMediaTitle('', null, metadata)).toBeNull();
    });
});
