import { createCatalogIndexBuild } from './catalog-index-build';
import {
    createCatalogIndexStore,
    ensureCatalogIndexSchema,
} from '@iptvnator/shared/database/catalog-index';
import type Database from 'better-sqlite3';

jest.mock('@iptvnator/shared/database/catalog-index', () => ({
    createCatalogIndexStore: jest.fn(),
    ensureCatalogIndexSchema: jest.fn(),
}));

describe('background catalog scheduling', () => {
    const batch = jest.fn();
    const rebuild = jest.fn();
    const sqlite = {} as Database.Database;
    beforeEach(() => {
        jest.useFakeTimers();
        jest.clearAllMocks();
        (createCatalogIndexStore as jest.Mock).mockReturnValue({
            batch,
            rebuild,
        });
        batch.mockReturnValue({ pending: false });
    });
    afterEach(() => {
        jest.useRealTimers();
    });

    it('defers startup, coalesces starts, yields between bounded batches and stops before close', () => {
        const getSqlite = jest.fn(() => sqlite);
        const build = createCatalogIndexBuild(getSqlite);
        build.start();
        build.start();
        expect(getSqlite).not.toHaveBeenCalled();
        batch.mockReturnValueOnce({ pending: true });
        jest.advanceTimersByTime(3000);
        expect(ensureCatalogIndexSchema).toHaveBeenCalledTimes(1);
        expect(batch).toHaveBeenCalledWith(250);
        expect(batch).toHaveBeenCalledTimes(1);
        jest.advanceTimersByTime(10);
        expect(batch).toHaveBeenCalledTimes(2);
        build.stop();
        jest.advanceTimersByTime(10000);
        expect(batch).toHaveBeenCalledTimes(2);
    });
    it('rebuilds via the existing worker connection and polls for external writes', () => {
        const build = createCatalogIndexBuild(() => sqlite);
        build.rebuild();
        jest.advanceTimersByTime(3000);
        expect(rebuild).toHaveBeenCalledTimes(1);
        jest.advanceTimersByTime(5000);
        expect(batch).toHaveBeenCalledTimes(2);
        expect(ensureCatalogIndexSchema).toHaveBeenCalledTimes(1);
        build.stop();
    });
    it('bounds retries, logs only fixed text, and never propagates failures to requests', () => {
        const warn = jest
            .spyOn(console, 'warn')
            .mockImplementation(() => undefined);
        const build = createCatalogIndexBuild(() => sqlite);
        batch.mockImplementation(() => {
            throw new Error('Synthetic private payload');
        });
        build.start();
        expect(() => jest.advanceTimersByTime(30000)).not.toThrow();
        expect(batch).toHaveBeenCalledTimes(3);
        expect(warn).toHaveBeenCalledTimes(3);
        expect(JSON.stringify(warn.mock.calls)).not.toContain(
            'private payload'
        );
        build.stop();
        warn.mockRestore();
    });
});
