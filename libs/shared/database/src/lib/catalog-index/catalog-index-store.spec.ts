import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type Database from 'better-sqlite3';
import { openNodeSqlite } from '../testing/node-sqlite-connection';
import { classifyCatalogEntry } from '@iptvnator/shared/interfaces/catalog-index';
import { createCatalogIndexStore } from './catalog-index-store';
import { ensureCatalogIndexSchema } from './catalog-index-schema';

function setup(path = ':memory:') {
    const db = openNodeSqlite(path);
    db.exec(
        readFileSync(
            join(__dirname, '../testing/fixtures/v0.24.0-schema.sql'),
            'utf8'
        )
    );
    db.exec(`PRAGMA foreign_keys=ON;
        INSERT INTO playlists(id,name,type) VALUES('a','Synthetic A','xtream'),('b','Synthetic B','xtream'),('s','Synthetic S','stalker');
        INSERT INTO categories(id,playlist_id,name,type,xtream_id) VALUES(1,'a','Movies','movies',1),(2,'b','Movies','movies',1),(3,'s','Movies','movies',1);
        INSERT INTO content(id,category_id,title,xtream_id,type,release_year,direct_source) VALUES
            (1,1,'Synthetic Journey [DUB][1080P]',1,'movie',2024,'https://media.example.test/a'),
            (2,2,'Synthetic Journey [L][4K]',1,'movie',2024,'https://media.example.test/b'),
            (3,3,'Synthetic Journey',1,'movie',2024,NULL);
        INSERT INTO favorites(content_id,playlist_id) VALUES(1,'a');
        INSERT INTO recently_viewed(content_id,playlist_id) VALUES(1,'a');
        INSERT INTO playback_positions(playlist_id,content_xtream_id,content_type,position_seconds) VALUES('a',1,'vod',42);`);
    ensureCatalogIndexSchema(db);
    return { db, store: createCatalogIndexStore(db, classifyCatalogEntry) };
}

function finish(store: ReturnType<typeof createCatalogIndexStore>, size = 2) {
    let batches = 0,
        changed = 0,
        processed = 0;
    for (;;) {
        const result = store.batch(size);
        changed += result.changed;
        processed += result.processed;
        expect(result.processed).toBeLessThanOrEqual(size);
        if (++batches > 10000) throw new Error('Index did not settle');
        if (!result.pending) return { batches, changed, processed };
    }
}

function snapshot(db: Database.Database) {
    return [
        'playlists',
        'categories',
        'content',
        'favorites',
        'recently_viewed',
        'playback_positions',
    ].map((table) => db.prepare(`SELECT * FROM ${table} ORDER BY id`).all());
}

describe('persistent derived catalog on real SQLite', () => {
    it('unifies active Xtream sources, retains raw rows and personal records, and rebuilds idempotently', () => {
        const { db, store } = setup();
        try {
            const before = snapshot(db);
            finish(store);
            const entries = store.entries();
            expect(entries).toHaveLength(2);
            expect(entries[0].work_id).toBe(entries[1].work_id);
            expect(entries[0].version_key).not.toBe(entries[1].version_key);
            expect(entries[0].evidence).not.toContain('https:');
            ensureCatalogIndexSchema(db);
            store.rebuild();
            finish(store);
            expect(store.entries()).toEqual(entries);
            expect(snapshot(db)).toEqual(before);
        } finally {
            db.close();
        }
    });
    it('updates only affected rows and retains work identity for technical refreshes', () => {
        const { db, store } = setup();
        try {
            finish(store);
            const before = store.entries();
            db.prepare(
                "UPDATE content SET title='Synthetic Journey [DUB][720P]' WHERE id=1"
            ).run();
            expect(finish(store).changed).toBe(1);
            expect(store.entries()[0].work_id).toBe(before[0].work_id);
            expect(store.entries()[1]).toEqual(before[1]);
            expect(finish(store)).toMatchObject({ changed: 0, processed: 0 });
        } finally {
            db.close();
        }
    });
    it('splits identity conflicts, and preserves singleton identity on compatible enrichment', () => {
        const { db, store } = setup();
        try {
            finish(store);
            const firstWork = store.entries()[0].work_id;
            db.prepare('UPDATE content SET tmdb_id=70 WHERE id=1').run();
            finish(store);
            const enriched = store.entries()[0].work_id;
            expect(enriched).not.toBe(store.entries()[1].work_id);
            db.prepare(
                "UPDATE content SET original_title='Synthetic Original' WHERE id=1"
            ).run();
            finish(store);
            expect(store.entries()[0].work_id).toBe(enriched);
            db.prepare('UPDATE content SET tmdb_id=71 WHERE id=1').run();
            finish(store);
            expect(store.entries()[0].work_id).not.toBe(enriched);
            expect(store.entries()[1].work_id).toBe(firstWork);
        } finally {
            db.close();
        }
    });
    it('tracks source enablement, hidden categories, deletions and reimport with new row IDs', () => {
        const { db, store } = setup();
        try {
            finish(store);
            const work = store.entries()[0].work_id;
            db.prepare(
                `UPDATE playlists SET payload='{"xtreamContentTypes":["series"]}' WHERE id='b'`
            ).run();
            finish(store);
            expect(store.entries()).toHaveLength(1);
            db.prepare("UPDATE playlists SET payload=NULL WHERE id='b'").run();
            finish(store);
            db.prepare('UPDATE categories SET hidden=1 WHERE id=2').run();
            finish(store);
            expect(store.entries()).toHaveLength(1);
            db.prepare('UPDATE categories SET hidden=0 WHERE id=2').run();
            finish(store);
            db.prepare('DELETE FROM content WHERE id=2').run();
            finish(store);
            db.prepare(
                "INSERT INTO content(id,category_id,title,xtream_id,type,release_year) VALUES(20,2,'Synthetic Journey [L][4K]',1,'movie',2024)"
            ).run();
            finish(store);
            expect(store.entries()[1]).toMatchObject({
                content_id: 20,
                work_id: work,
            });
            db.prepare("DELETE FROM playlists WHERE id='b'").run();
            finish(store);
            expect(store.entries()).toHaveLength(1);
        } finally {
            db.close();
        }
    });
    it('keeps typed identities and sparse/ambiguous works separate', () => {
        const { db, store } = setup();
        try {
            db.exec(`INSERT INTO content(id,category_id,title,xtream_id,type,release_year) VALUES
                (4,1,'Synthetic Journey [L]',1,'series',2024),
                (5,1,'Synthetic Journey [L]',2,'movie',NULL),
                (6,1,'Synthetic Journey [DVR]',3,'movie',2024),
                (7,1,'Synthetic Journey',4,'live',2024);`);
            finish(store);
            expect(store.entries()).toHaveLength(5);
            expect(
                new Set(store.entries().map((row) => row.work_id)).size
            ).toBe(4);
        } finally {
            db.close();
        }
    });
    it('rolls back a failed batch and retries without losing queued work or the old projection', () => {
        const { db, store } = setup();
        try {
            finish(store);
            const before = store.entries();
            db.prepare(
                "UPDATE content SET title='Synthetic Replacement (2025)' WHERE id=1"
            ).run();
            let fail = true;
            const faulty = createCatalogIndexStore(db, (entry) => {
                if (fail) throw new Error('Synthetic failure');
                return classifyCatalogEntry(entry);
            });
            expect(() => faulty.batch()).toThrow('Synthetic failure');
            expect(faulty.entries()).toEqual(before);
            fail = false;
            expect(finish(faulty).changed).toBe(1);
            expect(faulty.entries()[0].work_id).not.toBe(before[0].work_id);
        } finally {
            db.close();
        }
    });
    it('resumes committed batches and dirty work after closing and reopening SQLite', () => {
        const dir = mkdtempSync(join(tmpdir(), 'cine-catalog-'));
        const path = join(dir, 'catalog.db');
        const initial = setup(path);
        initial.store.batch(1);
        initial.db.close();
        const db = openNodeSqlite(path);
        try {
            ensureCatalogIndexSchema(db);
            const store = createCatalogIndexStore(db, classifyCatalogEntry);
            finish(store);
            expect(store.entries()).toHaveLength(2);
            expect(store.entries()[0].work_id).toBe(store.entries()[1].work_id);
        } finally {
            db.close();
            rmSync(dir, { recursive: true, force: true });
        }
    });
    it('bounds batches on a representative 20,000-row synthetic sample', () => {
        const { db, store } = setup();
        try {
            const insert = db.prepare(
                "INSERT INTO content(category_id,title,xtream_id,type,release_year) VALUES(1,?,?,'movie',2024)"
            );
            db.transaction(() => {
                for (let i = 10; i < 20010; i++)
                    insert.run(`Synthetic Work ${Math.floor(i / 2)} [4K]`, i);
            })();
            const start = performance.now();
            const result = finish(store, 250);
            expect(result.changed).toBe(20002);
            expect(
                db.prepare('SELECT count(*) AS n FROM cine_catalog_entry').get()
            ).toEqual({ n: 20002 });
            console.info('Synthetic catalog sample', {
                rows: 20000,
                ...result,
                elapsedMs: Math.round(performance.now() - start),
            });
        } finally {
            db.close();
        }
    });
});
