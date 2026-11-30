/** Real initialization + additive projection, under Electron's native SQLite ABI. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { closeDatabase, getDatabasePath, initDatabase } from '../connection';
import {
    createCatalogIndexStore,
    ensureCatalogIndexSchema,
    readCatalogPage,
    adjustCatalog,
} from '../../catalog-index';
import { classifyCatalogEntry } from '@iptvnator/shared/interfaces/catalog-index';

async function main() {
    const fixture = process.argv[2];
    const path = getDatabasePath();
    if (fixture === 'fresh') {
        await initDatabase();
        closeDatabase();
    }
    const legacy = new Database(path);
    if (fixture !== 'fresh') legacy.exec(readFileSync(fixture, 'utf8'));
    legacy.exec(`
        INSERT INTO playlists(id,name,type) VALUES('synthetic','Synthetic source','xtream');
        INSERT INTO categories(id,playlist_id,name,type,xtream_id) VALUES(1,'synthetic','Movies','movies',1);
        INSERT INTO content(id,category_id,title,xtream_id,type) VALUES
            (1,1,'Synthetic Journey (2024)[L][4K]',7,'movie');
        INSERT INTO recently_viewed(content_id,playlist_id) VALUES(1,'synthetic');
    `);
    if (fixture === 'fresh')
        legacy.exec(`INSERT INTO favorites(content_id,playlist_id,xtream_id,type,title)
        VALUES(1,'synthetic',7,'movie','Synthetic Journey (2024)[L][4K]')`);
    else
        legacy.exec(
            "INSERT INTO favorites(content_id,playlist_id) VALUES(1,'synthetic')"
        );
    const columns: unknown = legacy.pragma('table_info(content)');
    assert.ok(Array.isArray(columns), 'Expected SQLite column metadata');
    const hasDirectSource = columns.some(
        (column: unknown) =>
            typeof column === 'object' &&
            column !== null &&
            'name' in column &&
            column.name === 'direct_source'
    );
    if (hasDirectSource)
        legacy.exec(
            "UPDATE content SET direct_source='https://media.example.test/synthetic' WHERE id=1"
        );
    const hasPositions = Boolean(
        legacy
            .prepare(
                "SELECT 1 FROM sqlite_master WHERE name='playback_positions'"
            )
            .get()
    );
    if (hasPositions)
        legacy.exec(`INSERT INTO playback_positions(playlist_id,content_xtream_id,content_type,position_seconds)
        VALUES('synthetic',7,'vod',42)`);
    const snapshot = (db: Database.Database) => [
        db.prepare('SELECT id, name, type FROM playlists').all(),
        db
            .prepare(
                `SELECT id,category_id,title,xtream_id,type${hasDirectSource ? ',direct_source' : ''} FROM content`
            )
            .all(),
        db.prepare('SELECT id,content_id,playlist_id FROM favorites').all(),
        db
            .prepare('SELECT id,content_id,playlist_id FROM recently_viewed')
            .all(),
        hasPositions
            ? db
                  .prepare(
                      'SELECT playlist_id,content_xtream_id,position_seconds FROM playback_positions'
                  )
                  .all()
            : [],
    ];
    const before = snapshot(legacy);
    legacy.close();
    let workId: string | undefined;
    for (let startup = 0; startup < 2; startup++) {
        await initDatabase();
        closeDatabase();
        const db = new Database(path);
        try {
            ensureCatalogIndexSchema(db);
            const store = createCatalogIndexStore(db, classifyCatalogEntry);
            if (startup) store.rebuild();
            while (store.batch(2).pending) {
                /* tiny synthetic fixture */
            }
            const [entry] = store.entries();
            assert.equal(store.entries().length, 1);
            assert.equal(JSON.parse(entry.evidence).language, 'subtitled');
            if (workId) assert.equal(entry.work_id, workId);
            workId = entry.work_id;
            const query = { sourceIds: ['synthetic'], kind: 'movie' as const };
            let page = readCatalogPage(db, query, false)!;
            if (!startup) {
                adjustCatalog(
                    db,
                    {
                        sourceId: 'synthetic',
                        kind: 'movie',
                        action: 'separate',
                        revision: page.revision,
                        versions: [
                            { providerId: 7, workId: page.items[0].work_id },
                        ],
                    },
                    false
                );
            }
            page = readCatalogPage(db, query, false)!;
            assert.equal(
                page.items[0].work_id,
                `separate:${entry.version_key}`
            );
            if (startup) {
                adjustCatalog(
                    db,
                    {
                        sourceId: 'synthetic',
                        kind: 'movie',
                        action: 'reset',
                        revision: page.revision,
                        versions: [
                            { providerId: 7, workId: page.items[0].work_id },
                        ],
                    },
                    false
                );
                assert.equal(
                    readCatalogPage(db, query, false)!.items[0].work_id,
                    entry.work_id
                );
            }
            assert.deepEqual(snapshot(db), before);
            assert.deepEqual(db.pragma('foreign_key_check'), []);
            assert.deepEqual(db.pragma('integrity_check'), [
                { integrity_check: 'ok' },
            ]);
        } finally {
            db.close();
        }
    }
    process.stdout.write('catalog upgrade verified');
}

void main().catch((error: unknown) => {
    console.error('Synthetic catalog upgrade failed', error);
    process.exitCode = 1;
});
