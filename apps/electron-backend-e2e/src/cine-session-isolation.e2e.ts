import { expect, test, _electron as electron } from '@playwright/test';
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

test('desktop isolates actual persistence, retains synthetic data and blocks inherited updates', async () => {
    const directory = resolve('tmp/cine-session-mission03');
    mkdirSync(directory, { recursive: true });
    const root = mkdtempSync(join(directory, 'profile-'));
    const upstream = join(root, 'synthetic-upstream');
    mkdirSync(upstream);
    const sentinel = join(upstream, 'retained.txt');
    writeFileSync(sentinel, 'synthetic upstream data');
    const env = {
        ...process.env,
        ELECTRON_IS_DEV: '0',
        CINE_SESSION_TEST_DATA_DIR: root,
        IPTVNATOR_E2E_DATA_DIR: upstream,
        IPTVNATOR_DATA_DIR: upstream,
        IPTVNATOR_COMPILE_CACHE_DIR: upstream,
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const launch = () =>
        electron.launch({ args: ['dist/apps/electron-backend/main.js'], env });
    let application = await launch();
    try {
        let inheritedReleaseRequests = 0;
        await application
            .context()
            .route('**/api.github.com/repos/4gray/**', (route) => {
                inheritedReleaseRequests++;
                return route.abort();
            });
        let window = await application.firstWindow();
        await window.waitForFunction(
            () => typeof window.electron?.dbGetAppPlaylists === 'function'
        );
        const paths = await application.evaluate(
            ({ app, BrowserWindow, nativeImage }) => ({
                userData: app.getPath('userData'),
                sessionData: app.getPath('sessionData'),
                logs: app.getPath('logs'),
                crashDumps: app.getPath('crashDumps'),
                root: process.env.IPTVNATOR_DATA_DIR,
                cache: process.env.IPTVNATOR_COMPILE_CACHE_DIR,
                name: app.getName(),
                title: BrowserWindow.getAllWindows()[0].getTitle(),
                iconLoaded: !nativeImage
                    .createFromPath(
                        `${app.getAppPath()}/assets/cine-session.png`
                    )
                    .isEmpty(),
            })
        );
        expect(paths).toMatchObject({
            userData: join(root, 'user-data'),
            sessionData: join(root, 'session-data'),
            logs: join(root, 'logs'),
            crashDumps: join(root, 'crash-dumps'),
            root,
            cache: join(root, 'v8-compile-cache'),
            name: 'Cine Session Player',
            title: 'Cine Session Player',
            iconLoaded: true,
        });
        expect(
            await window.evaluate(() => window.electron.dbGetAppPlaylists())
        ).toEqual([]);
        await window.evaluate(async () => {
            await window.electron.dbUpsertAppPlaylist({
                _id: 'cine-session-synthetic',
                title: 'Synthetic local source',
                channels: [],
                favorites: [],
            });
            await window.electron.dbRecoverLegacyPlaylists();
        });
        expect(existsSync(join(root, 'databases', 'iptvnator.db'))).toBe(true);
        expect(existsSync(join(upstream, 'databases'))).toBe(false);
        expect(readFileSync(sentinel, 'utf8')).toBe('synthetic upstream data');
        // Fetch sentinel is installed in main, so manual IPC cannot escape to GitHub.
        await application.evaluate(() => {
            let calls = 0;
            globalThis.fetch = Object.assign(
                async () => {
                    calls++;
                    throw new Error('Unexpected updater network');
                },
                { readCalls: () => calls }
            );
        });
        const updates = await window.evaluate(async () => ({
            check: await window.electron.checkForAppUpdate(),
            download: await window.electron.downloadAppUpdate(),
            install: await window.electron.installAppUpdate(),
            notes: await window.electron.getAppUpdateReleaseNotes(),
        }));
        expect(updates.check).toMatchObject({
            status: 'unsupported',
            supportedSelfUpdate: false,
        });
        expect(updates.download.status).toBe('unsupported');
        expect(updates.install.status).toBe('unsupported');
        expect(updates.notes.bodyMarkdown).toBe('');
        await window.locator('a[href$="/workspace/settings"]').click();
        await expect(window.locator('form').first()).toBeVisible();
        expect(inheritedReleaseRequests).toBe(0);
        expect(
            await application.evaluate(() =>
                (
                    globalThis.fetch as typeof fetch & { readCalls(): number }
                ).readCalls()
            )
        ).toBe(0);
        await application.close();
        expect(existsSync(join(root, 'config', 'config.json'))).toBe(true);
        expect(existsSync(join(root, 'session-data', 'IndexedDB'))).toBe(true);
        expect(existsSync(join(root, 'session-data', 'Cache'))).toBe(true);
        expect(existsSync(join(root, 'v8-compile-cache'))).toBe(true);
        application = await launch();
        window = await application.firstWindow();
        await window.waitForFunction(
            () => typeof window.electron?.dbGetAppPlaylists === 'function'
        );
        const retained = await window.evaluate(() =>
            window.electron.dbGetAppPlaylists()
        );
        expect(retained).toHaveLength(1);
        expect(retained[0]._id).toBe('cine-session-synthetic');
        expect(readFileSync(sentinel, 'utf8')).toBe('synthetic upstream data');
    } finally {
        await application.close();
    }
});
