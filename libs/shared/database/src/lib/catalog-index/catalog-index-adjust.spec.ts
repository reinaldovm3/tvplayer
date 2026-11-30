import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { openNodeSqlite } from '../testing/node-sqlite-connection';
import {
    classifyCatalogEntry,
    type CatalogAdjustment,
} from '@iptvnator/shared/interfaces/catalog-index';
import { ensureCatalogIndexSchema } from './catalog-index-schema';
import { createCatalogIndexStore } from './catalog-index-store';
import { readCatalogPage } from './catalog-index-query';
import { adjustCatalog } from './catalog-index-adjust';

function setup(path = ':memory:', seed = true) {
    const db = openNodeSqlite(path);
    if (seed) {
        db.exec(
            readFileSync(
                join(__dirname, '../testing/fixtures/v0.24.0-schema.sql'),
                'utf8'
            )
        );
        db.exec(
            'ALTER TABLE categories ADD COLUMN locked INTEGER NOT NULL DEFAULT 0'
        );
        db.exec(`INSERT INTO playlists(id,name,type) VALUES('a','Synthetic source','xtream');
            INSERT INTO categories(id,playlist_id,name,type,xtream_id) VALUES(1,'a','Synthetic movies','movies',1),(2,'a','Synthetic private','movies',2);
            INSERT INTO content(id,category_id,xtream_id,type,title,poster_url,rating,direct_source) VALUES
            (1,1,101,'movie','Synthetic Journey','https://art.example.test/a','7','https://media.example.test/a'),
            (2,1,102,'movie','Synthetic Journey [L]','https://art.example.test/b','7','https://media.example.test/b'),
            (3,2,103,'movie','Synthetic Journey',NULL,NULL,NULL),
            (4,1,104,'movie','Other Synthetic Journey',NULL,NULL,NULL);
            INSERT INTO favorites(content_id,playlist_id) VALUES(1,'a');
            INSERT INTO recently_viewed(content_id,playlist_id) VALUES(1,'a');
            INSERT INTO playback_positions(playlist_id,content_xtream_id,content_type,position_seconds) VALUES('a',101,'vod',42);`);
    }
    ensureCatalogIndexSchema(db);
    const store = createCatalogIndexStore(db, classifyCatalogEntry);
    const finish = () => {
        for (let i = 0; i < 100; i++) if (!store.batch(2).pending) return;
        throw new Error('Index did not settle');
    };
    finish();
    const read = (locked = false) =>
        readCatalogPage(
            db,
            { sourceIds: ['a'], kind: 'movie', versions: true, limit: 100 },
            locked
        )!;
    const apply = (
        action: CatalogAdjustment['action'],
        ids: number[],
        locked = false
    ) => {
        const page = read(locked);
        adjustCatalog(
            db,
            {
                sourceId: 'a',
                kind: 'movie',
                action,
                revision: page.revision,
                versions: ids.map((providerId) => ({
                    providerId,
                    workId:
                        page.items.find((row) => row.xtream_id === providerId)
                            ?.work_id ?? 'stale',
                })),
            },
            locked
        );
    };
    const groups = () =>
        readCatalogPage(db, { sourceIds: ['a'], kind: 'movie' }, false)!.total;
    const originals = () =>
        [
            'playlists',
            'categories',
            'content',
            'favorites',
            'recently_viewed',
            'playback_positions',
        ].map((table) =>
            db.prepare(`SELECT * FROM ${table} ORDER BY id`).all()
        );
    return { db, store, finish, read, apply, groups, originals };
}

describe('reversible catalog overrides on real SQLite', () => {
    it('adds rating grouping, separates, restores and groups manually without changing originals', () => {
        const s = setup();
        try {
            const original = s.originals();
            expect(s.groups()).toBe(3);
            s.apply('separate', [101, 102]);
            expect(s.groups()).toBe(4);
            s.apply('reset', [101, 102]);
            expect(s.groups()).toBe(3);
            s.apply('group', [101, 102, 103]);
            expect(s.groups()).toBe(2);
            s.store.rebuild();
            s.finish();
            expect(s.groups()).toBe(2);
            expect(s.originals()).toEqual(original);
            s.apply('reset', [101, 102, 103]);
            expect(s.groups()).toBe(3);
        } finally {
            s.db.close();
        }
    });
    it('recalculates both old and new buckets on rating/title changes and deletion', () => {
        const s = setup();
        try {
            expect(s.groups()).toBe(3);
            s.db.exec("UPDATE content SET rating='8' WHERE id=2");
            s.finish();
            expect(s.groups()).toBe(4);
            s.db.exec(
                "UPDATE content SET rating='7',poster_url=NULL WHERE id=2"
            );
            s.finish();
            expect(s.groups()).toBe(3);
            s.db.exec(
                "UPDATE content SET title='Other Synthetic Journey' WHERE id=2"
            );
            s.finish();
            expect(s.groups()).toBe(4);
        } finally {
            s.db.close();
        }
    });
    it('rejects incompatible, stale, unknown and duplicate selections atomically', () => {
        const s = setup();
        try {
            expect(() => s.apply('group', [101, 104])).toThrow('Incompatible');
            expect(() => s.apply('group', [101, 999])).toThrow(
                'selection changed'
            );
            expect(() => s.apply('separate', [101, 101])).toThrow('Invalid');
            const page = s.read();
            s.apply('separate', [102]);
            expect(() =>
                adjustCatalog(
                    s.db,
                    {
                        sourceId: 'a',
                        kind: 'movie',
                        action: 'reset',
                        revision: page.revision,
                        versions: [
                            { providerId: 101, workId: page.items[0].work_id },
                        ],
                    },
                    false
                )
            ).toThrow('selection changed');
            expect(
                s.db
                    .prepare('SELECT count(*) n FROM cine_catalog_override')
                    .get()
            ).toEqual({ n: 1 });
        } finally {
            s.db.close();
        }
    });
    it('revalidates hidden, locked, disabled and removed sources before writing', () => {
        const s = setup();
        try {
            s.db.exec('UPDATE categories SET locked=1 WHERE id=2');
            s.finish();
            expect(() => s.apply('group', [101, 103], true)).toThrow();
            s.db.exec('UPDATE categories SET hidden=1 WHERE id=2');
            s.finish();
            expect(() => s.apply('separate', [103])).toThrow();
            s.db.exec(
                `UPDATE playlists SET payload='{"xtreamContentTypes":["series"]}' WHERE id='a'`
            );
            s.finish();
            expect(() => s.apply('separate', [101])).toThrow();
            expect(
                s.db
                    .prepare('SELECT count(*) n FROM cine_catalog_override')
                    .get()
            ).toEqual({ n: 0 });
        } finally {
            s.db.close();
        }
    });
    it('deactivates exceptions on conflicting ID reuse and retains them across cache replacement', () => {
        const s = setup();
        try {
            s.apply('group', [101, 103]);
            const manual = s
                .read()
                .items.find((row) => row.xtream_id === 101)!.work_id;
            s.db.exec(
                "UPDATE content SET title='Other Synthetic Journey' WHERE id=3"
            );
            s.finish();
            expect(
                s.read().items.find((row) => row.xtream_id === 103)!.work_id
            ).not.toBe(manual);
            s.db.exec(
                "UPDATE content SET title='Synthetic Journey' WHERE id=3"
            );
            s.finish();
            expect(
                s.read().items.find((row) => row.xtream_id === 103)!.work_id
            ).toBe(manual);
            s.db.exec('UPDATE content SET id=30 WHERE id=3');
            s.store.rebuild();
            s.finish();
            expect(
                s.read().items.find((row) => row.xtream_id === 103)!.work_id
            ).toBe(manual);
        } finally {
            s.db.close();
        }
    });
    it('keeps corrections after closing and reopening a historical database', () => {
        const dir = mkdtempSync(join(tmpdir(), 'cine-corrections-'));
        try {
            const path = join(dir, 'synthetic.db'),
                first = setup(path);
            try {
                first.apply('separate', [101]);
            } finally {
                first.db.close();
            }
            const second = setup(path, false);
            try {
                second.store.rebuild();
                second.finish();
                expect(second.groups()).toBe(4);
            } finally {
                second.db.close();
            }
        } finally {
            rmSync(dir, { recursive: true, force: true });
        }
    });
    it('rolls back every sidecar write and its revision when a later write fails', () => {
        const s = setup();
        try {
            const revision = s.read().revision;
            s.db
                .exec(`CREATE TRIGGER synthetic_override_failure BEFORE INSERT ON cine_catalog_override
                WHEN new.version_key='["a","movie",102]' BEGIN SELECT RAISE(ABORT,'Synthetic write failure'); END;`);
            expect(() => s.apply('group', [101, 102])).toThrow(
                'Synthetic write failure'
            );
            expect(
                s.db
                    .prepare('SELECT count(*) n FROM cine_catalog_override')
                    .get()
            ).toEqual({ n: 0 });
            expect(s.read().revision).toBe(revision);
        } finally {
            s.db.close();
        }
    });
});
