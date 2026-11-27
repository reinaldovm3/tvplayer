import { mkdirSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import {
    CINE_SESSION_ID,
    CINE_SESSION_NAME,
    CINE_SESSION_TECHNICAL_NAME,
} from './cine-session-identity';

interface ProfileApp {
    readonly isPackaged: boolean;
    getPath(name: 'appData'): string;
    setPath(name: string, value: string): void;
    setName(name: string): void;
    setAppUserModelId(id: string): void;
}

/** Must run before compile-cache, electron-conf, source profiles or SQLite. */
export function configureCineSessionProfile(
    app: ProfileApp,
    env: NodeJS.ProcessEnv = process.env,
    platform = process.platform
): string {
    const testRoot = !app.isPackaged && env.CINE_SESSION_TEST_DATA_DIR?.trim();
    if (testRoot && !isAbsolute(testRoot)) {
        throw new Error('CINE_SESSION_TEST_DATA_DIR must be absolute');
    }
    const root =
        testRoot ||
        join(
            app.getPath('appData'),
            CINE_SESSION_TECHNICAL_NAME + (app.isPackaged ? '' : '-development')
        );
    app.setName(CINE_SESSION_NAME);
    if (platform === 'win32') {
        app.setAppUserModelId(
            CINE_SESSION_ID + (app.isPackaged ? '' : '.development')
        );
    }
    // Internal adapter to the existing shared database/config path helpers.
    // Never honor inherited IPTVnator directories in this independent desktop app.
    env.IPTVNATOR_DATA_DIR = root;
    env.IPTVNATOR_E2E_DATA_DIR = root;
    env.IPTVNATOR_COMPILE_CACHE_DIR = join(root, 'v8-compile-cache');
    delete env.IPTVNATOR_SOURCE_PROFILE;
    for (const [name, relative] of Object.entries({
        userData: 'user-data',
        sessionData: 'session-data',
        logs: 'logs',
        crashDumps: 'crash-dumps',
    })) {
        const directory = join(root, relative);
        mkdirSync(directory, { recursive: true });
        app.setPath(name, directory);
    }
    return root;
}
