/** Focused real Electron/worker smoke. Never opens an installed application profile. */
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { Worker } from 'node:worker_threads';
import Database from 'better-sqlite3';
import {
    initDatabase,
    closeDatabase,
    getDatabasePath,
} from '@iptvnator/shared/database';
import type { CatalogPage } from '@iptvnator/shared/interfaces/catalog-index';

async function main() {
    assert.ok(
        process.env['IPTVNATOR_E2E_DATA_DIR'],
        'Disposable E2E root required'
    );
    assert.equal(process.env['IPTVNATOR_SOURCE_PROFILE'] ?? '', '');
    await initDatabase();
    closeDatabase();
    const db = new Database(getDatabasePath());
    db.exec(`INSERT INTO playlists(id,name,type) VALUES('synthetic','Synthetic source','xtream');
        INSERT INTO categories(id,playlist_id,name,type,xtream_id) VALUES(1,'synthetic','Synthetic movies','movies',1),(2,'synthetic','Synthetic private','movies',2);
        INSERT INTO content(id,category_id,xtream_id,type,title,poster_url,rating) VALUES
        (1,1,101,'movie','Synthetic Journey [DUB][1080P]','https://art.example.test/a','7'),
        (2,2,102,'movie','Synthetic Journey [L][4K]','https://art.example.test/b','7');`);
    const worker = new Worker(
        resolve('dist/apps/electron-backend/workers/database.worker.js'),
        {
            execArgv: [],
            workerData: { nativeModuleSearchPaths: [resolve('node_modules')] },
        }
    );
    let serial = 0;
    try {
        const [ready] = await once(worker, 'message');
        assert.equal(ready.type, 'ready');
        const request = <T>(operation: string, payload: unknown) =>
            new Promise<T>((done, reject) => {
                const requestId = `synthetic-${++serial}`;
                const timer = setTimeout(() => {
                    worker.off('message', receive);
                    reject(new Error('Catalog request timeout'));
                }, 5000);
                function receive(message: {
                    type: string;
                    requestId: string;
                    success: boolean;
                    result: T;
                }) {
                    if (
                        message.type !== 'response' ||
                        message.requestId !== requestId
                    )
                        return;
                    worker.off('message', receive);
                    clearTimeout(timer);
                    if (message.success) done(message.result);
                    else reject(new Error('Catalog request rejected'));
                }
                worker.on('message', receive);
                worker.postMessage({
                    type: 'request',
                    requestId,
                    operation,
                    payload,
                });
            });
        const read = () =>
            request<CatalogPage | null>('DB_CATALOG_PAGE', {
                sourceIds: ['synthetic'],
                kind: 'movie',
                limit: 1,
            });
        assert.equal(await read(), null);
        const deadline = Date.now() + 15000;
        let page: CatalogPage | null = null;
        while (!page && Date.now() < deadline) {
            await new Promise((done) => setTimeout(done, 100));
            page = await read();
        }
        assert.equal(page?.total, 1);
        assert.equal(page?.items.length, 1);
        assert.equal(page?.items[0].versionCount, 2);
        const versions = await request<CatalogPage>('DB_CATALOG_PAGE', {
            sourceIds: ['synthetic'],
            kind: 'movie',
            versions: true,
        });
        await request('DB_CATALOG_ADJUST', {
            sourceId: 'synthetic',
            kind: 'movie',
            action: 'separate',
            revision: versions.revision,
            versions: versions.items.map((row) => ({
                providerId: row.xtream_id,
                workId: row.work_id,
            })),
        });
        page = await read();
        assert.equal(page?.total, 2);
        const separated = await request<CatalogPage>('DB_CATALOG_PAGE', {
            sourceIds: ['synthetic'],
            kind: 'movie',
            versions: true,
        });
        await request('DB_CATALOG_ADJUST', {
            sourceId: 'synthetic',
            kind: 'movie',
            action: 'group',
            revision: separated.revision,
            versions: separated.items.map((row) => ({
                providerId: row.xtream_id,
                workId: row.work_id,
            })),
        });
        assert.equal((await read())?.total, 1);
        const manual = await request<CatalogPage>('DB_CATALOG_PAGE', {
            sourceIds: ['synthetic'],
            kind: 'movie',
            versions: true,
        });
        await request('DB_CATALOG_ADJUST', {
            sourceId: 'synthetic',
            kind: 'movie',
            action: 'reset',
            revision: manual.revision,
            versions: manual.items.map((row) => ({
                providerId: row.xtream_id,
                workId: row.work_id,
            })),
        });
        assert.equal((await read())?.items[0].versionCount, 2);
        db.prepare('UPDATE categories SET locked=1 WHERE id=2').run();
        worker.postMessage({ type: 'parental-lock', active: true });
        page = await read();
        assert.equal(page?.items[0].versionCount, 1);
        assert.equal(page?.items[0].traits.length, 1);
        assert.equal(page?.items[0].traits[0].language, 'dubbed');
        await assert.rejects(
            request('DB_CATALOG_ADJUST', {
                sourceId: 'synthetic',
                kind: 'movie',
                action: 'reset',
                revision: page!.revision,
                versions: [{ providerId: 102, workId: page!.items[0].work_id }],
            })
        );
        db.prepare('DELETE FROM content WHERE id=1').run();
        assert.equal(await read(), null);
        console.log(
            'Catalog worker smoke passed: fallback, grouping, manual separation/grouping, permission rejection and dirty fallback.'
        );
    } finally {
        const exited = once(worker, 'exit');
        worker.postMessage({ type: 'close' });
        await exited;
        db.close();
    }
}
void main().catch(() => {
    console.error('Synthetic catalog page smoke failed');
    process.exitCode = 1;
});
