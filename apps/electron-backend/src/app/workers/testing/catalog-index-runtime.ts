/** Run under Electron as Node, with an explicitly disposable E2E data root. */
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { Worker } from 'node:worker_threads';
import Database from 'better-sqlite3';
import {
    closeDatabase,
    getDatabasePath,
    initDatabase,
} from '@iptvnator/shared/database';
import type {
    DbWorkerMessage,
    DbWorkerOperation,
} from '../database-worker.types';

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

async function until(check: () => boolean): Promise<void> {
    const deadline = Date.now() + 20000;
    while (!check()) {
        assert.ok(
            Date.now() < deadline,
            'Synthetic worker condition timed out'
        );
        await wait(25);
    }
}

async function main() {
    assert.ok(
        process.env['IPTVNATOR_E2E_DATA_DIR'],
        'An isolated synthetic E2E data root is required'
    );
    assert.equal(process.env['IPTVNATOR_SOURCE_PROFILE'] ?? '', '');
    await initDatabase();
    closeDatabase();
    const db = new Database(getDatabasePath());
    let worker: Worker | undefined;
    let requestId = 0;
    const currentWorker = (): Worker => {
        assert.ok(worker, 'Synthetic worker is not running');
        return worker;
    };
    const launch = async () => {
        worker = new Worker(
            resolve('dist/apps/electron-backend/workers/database.worker.js'),
            {
                execArgv: [],
                workerData: {
                    nativeModuleSearchPaths: [resolve('node_modules')],
                },
            }
        );
        const [ready] = await once(worker, 'message');
        assert.equal(ready.type, 'ready');
    };
    const request = (operation: DbWorkerOperation, payload: unknown) =>
        new Promise<unknown>((done, reject) => {
            const id = `synthetic-${++requestId}`;
            const instance = currentWorker();
            const timeout = setTimeout(() => {
                cleanup();
                reject(new Error('Synthetic request timed out'));
            }, 5000);
            const cleanup = () => {
                clearTimeout(timeout);
                instance.off('message', receive);
            };
            const receive = (message: DbWorkerMessage) => {
                if (message.type !== 'response' || message.requestId !== id)
                    return;
                cleanup();
                if (message.success) done(message.result);
                else reject(new Error('Synthetic worker request failed'));
            };
            instance.on('message', receive);
            instance.postMessage({
                type: 'request',
                requestId: id,
                operation,
                payload,
            });
        });
    const close = async () => {
        const instance = currentWorker();
        const exiting = once(instance, 'exit');
        instance.postMessage({ type: 'close' });
        const [code] = await exiting;
        assert.equal(code, 0);
        worker = undefined;
    };
    try {
        db.exec(`INSERT INTO playlists(id,name,type) VALUES('synthetic','Synthetic source','xtream');
            INSERT INTO categories(id,playlist_id,name,type,xtream_id) VALUES(1,'synthetic','Movies','movies',1);
            INSERT INTO app_state(key,value) VALUES('synthetic-smoke','retained');`);
        const insert =
            db.prepare(`INSERT INTO content(category_id,title,xtream_id,type,release_year,direct_source)
            VALUES(1,?,?,'movie',2024,'https://media.example.test/synthetic')`);
        db.transaction(() => {
            for (let i = 1; i <= 2000; i++)
                insert.run(`Synthetic Journey ${Math.floor(i / 2)} [L][4K]`, i);
        })();
        await launch();
        assert.equal(
            await request('DB_GET_APP_STATE', { key: 'synthetic-smoke' }),
            'retained'
        );
        // The first request returns before schema installation/index construction.
        assert.equal(
            db
                .prepare(
                    "SELECT 1 FROM sqlite_master WHERE name='cine_catalog_entry'"
                )
                .get(),
            undefined
        );
        await until(() =>
            Boolean(
                db
                    .prepare(
                        "SELECT 1 FROM sqlite_master WHERE name='cine_catalog_state'"
                    )
                    .get()
            )
        );
        let readsDuringBuild = 0;
        await until(() => {
            const state = db
                .prepare('SELECT seeded FROM cine_catalog_state WHERE id=1')
                .get() as { seeded: number };
            return Boolean(state.seeded);
        });
        assert.equal(
            (
                db
                    .prepare('SELECT count(*) AS n FROM cine_catalog_entry')
                    .get() as { n: number }
            ).n,
            2000
        );
        const first = db
            .prepare('SELECT * FROM cine_catalog_entry WHERE content_id=1')
            .get() as { work_id: string; evidence: string };
        db.prepare(
            "UPDATE content SET title='Synthetic Journey 0 [L][720P]' WHERE id=1"
        ).run();
        while (
            (
                db
                    .prepare(
                        'SELECT evidence FROM cine_catalog_entry WHERE content_id=1'
                    )
                    .get() as { evidence: string }
            ).evidence === first.evidence
        ) {
            assert.equal(
                await request('DB_GET_APP_STATE', { key: 'synthetic-smoke' }),
                'retained'
            );
            readsDuringBuild++;
            assert.ok(
                readsDuringBuild < 300,
                'Incremental work did not finish'
            );
            await wait(25);
        }
        assert.equal(
            (
                db
                    .prepare(
                        'SELECT work_id FROM cine_catalog_entry WHERE content_id=1'
                    )
                    .get() as { work_id: string }
            ).work_id,
            first.work_id
        );
        db.prepare(
            "UPDATE cine_catalog_entry SET evidence='broken' WHERE content_id=2"
        ).run();
        currentWorker().postMessage({ type: 'catalog-index-rebuild' });
        // Rebuild repairs derived data without touching the authoritative catalog.
        await until(
            () =>
                (
                    db
                        .prepare(
                            'SELECT evidence FROM cine_catalog_entry WHERE content_id=2'
                        )
                        .get() as { evidence: string }
                ).evidence !== 'broken'
        );
        await until(
            () =>
                (
                    db
                        .prepare(
                            'SELECT seeded FROM cine_catalog_state WHERE id=1'
                        )
                        .get() as { seeded: number }
                ).seeded === 1
        );
        assert.equal(
            await request('DB_GET_APP_STATE', { key: 'synthetic-smoke' }),
            'retained'
        );
        await close();
        await launch();
        assert.equal(
            await request('DB_GET_APP_STATE', { key: 'synthetic-smoke' }),
            'retained'
        );
        assert.equal(
            (
                db
                    .prepare(
                        'SELECT work_id FROM cine_catalog_entry WHERE content_id=1'
                    )
                    .get() as { work_id: string }
            ).work_id,
            first.work_id
        );
        assert.equal(
            (
                db
                    .prepare('SELECT direct_source FROM content WHERE id=1')
                    .get() as { direct_source: string }
            ).direct_source,
            'https://media.example.test/synthetic'
        );
        await close();
        console.log(
            JSON.stringify({
                result: 'catalog worker runtime verified',
                rows: 2000,
                legacyReadsDuringIncrementalUpdate: readsDuringBuild,
            })
        );
    } finally {
        if (worker) await worker.terminate();
        db.close();
    }
}

void main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
});
