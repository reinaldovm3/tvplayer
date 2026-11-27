import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { configureCineSessionProfile } from './cine-session-profile';

describe('Cine Session desktop profile', () => {
    const root = mkdtempSync(join(tmpdir(), 'cine-session-profile-test-'));
    const makeApp = (isPackaged: boolean) => ({
        isPackaged,
        getPath: jest.fn(() => root),
        setPath: jest.fn(),
        setName: jest.fn(),
        setAppUserModelId: jest.fn(),
    });

    it.each([false, true])(
        'isolates all persistence before startup (packaged=%s)',
        (isPackaged) => {
            const app = makeApp(isPackaged);
            const original = join(root, 'upstream-marker');
            writeFileSync(original, 'synthetic data retained');
            const env = {
                IPTVNATOR_DATA_DIR: original,
                IPTVNATOR_E2E_DATA_DIR: original,
                IPTVNATOR_COMPILE_CACHE_DIR: original,
                IPTVNATOR_SOURCE_PROFILE: 'a'.repeat(64),
            };
            const profile = configureCineSessionProfile(app, env, 'win32');
            expect(profile).toBe(
                join(
                    root,
                    'cine-session-player' + (isPackaged ? '' : '-development')
                )
            );
            expect(env.IPTVNATOR_E2E_DATA_DIR).toBe(profile);
            expect(env.IPTVNATOR_DATA_DIR).toBe(profile);
            expect(env.IPTVNATOR_COMPILE_CACHE_DIR).toBe(
                join(profile, 'v8-compile-cache')
            );
            expect(env.IPTVNATOR_SOURCE_PROFILE).toBeUndefined();
            expect(app.setName).toHaveBeenCalledWith('Cine Session Player');
            expect(app.setAppUserModelId).toHaveBeenCalledWith(
                'com.cinesession.player' + (isPackaged ? '' : '.development')
            );
            for (const [key, folder] of [
                ['userData', 'user-data'],
                ['sessionData', 'session-data'],
                ['logs', 'logs'],
                ['crashDumps', 'crash-dumps'],
            ]) {
                expect(app.setPath).toHaveBeenCalledWith(
                    key,
                    join(profile, folder)
                );
                expect(existsSync(join(profile, folder))).toBe(true);
            }
            expect(readFileSync(original, 'utf8')).toBe(
                'synthetic data retained'
            );
        }
    );

    it('ignores test roots in production', () => {
        const app = makeApp(true);
        expect(
            configureCineSessionProfile(app, {
                CINE_SESSION_TEST_DATA_DIR: join(root, 'test'),
            })
        ).toBe(join(root, 'cine-session-player'));
    });

    it('allows an explicit synthetic test root only in unpackaged runs', () => {
        const app = makeApp(false);
        const test = join(root, 'test');
        expect(
            configureCineSessionProfile(
                app,
                { CINE_SESSION_TEST_DATA_DIR: test },
                'linux'
            )
        ).toBe(test);
        expect(app.setAppUserModelId).not.toHaveBeenCalled();
        expect(() =>
            configureCineSessionProfile(app, {
                CINE_SESSION_TEST_DATA_DIR: '../relative',
            })
        ).toThrow('must be absolute');
    });
});
