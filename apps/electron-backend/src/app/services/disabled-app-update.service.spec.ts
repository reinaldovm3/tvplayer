import { DisabledAppUpdateService } from './disabled-app-update.service';

describe('Cine Session disabled updates', () => {
    it('never fetches on startup, checks, channel changes, download, install or notes', async () => {
        const fetchSpy = jest
            .spyOn(globalThis, 'fetch')
            .mockRejectedValue(new Error('Unexpected network'));
        try {
            const service = new DisabledAppUpdateService('0.25.0');
            for (const channel of ['stable', 'nightly'] as const) {
                service.setChannel(channel);
                for (const status of [
                    await service.checkForUpdatesOnStartup(),
                    await service.checkForUpdates(),
                    await service.downloadUpdate(),
                    service.installUpdate(),
                ]) {
                    expect(status).toMatchObject({
                        status: 'unsupported',
                        supportedSelfUpdate: false,
                        channel,
                    });
                    expect(status.manualDownloadUrl).not.toContain('4gray');
                }
                expect(await service.getReleaseNotes()).toMatchObject({
                    bodyMarkdown: '',
                    hasPrevious: false,
                    hasNext: false,
                });
            }
            expect(fetchSpy).not.toHaveBeenCalled();
        } finally {
            fetchSpy.mockRestore();
        }
    });
});
