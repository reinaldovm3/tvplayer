import type Database from 'better-sqlite3';

/** Lazy, additive projection; called in the worker, after historical migrations. */
export function ensureCatalogIndexSchema(db: Database.Database): void {
    db.transaction(() => {
        db.exec(`
            CREATE TABLE IF NOT EXISTS cine_catalog_state (
                id INTEGER PRIMARY KEY CHECK(id = 1), cursor INTEGER NOT NULL,
                seeded INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 0
            );
            INSERT OR IGNORE INTO cine_catalog_state(id, cursor, seeded) VALUES(1, 0, 0);
            CREATE TABLE IF NOT EXISTS cine_catalog_identity (
                match_key TEXT PRIMARY KEY, work_id TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS cine_catalog_entry (
                content_id INTEGER PRIMARY KEY, version_key TEXT NOT NULL,
                source_id TEXT NOT NULL, work_id TEXT NOT NULL, evidence TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS cine_catalog_entry_work ON cine_catalog_entry(work_id);
            CREATE INDEX IF NOT EXISTS cine_catalog_entry_title ON cine_catalog_entry(json_extract(evidence,'$.title'));
            CREATE INDEX IF NOT EXISTS cine_catalog_entry_source ON cine_catalog_entry(source_id, content_id);
            CREATE TABLE IF NOT EXISTS cine_catalog_dirty (content_id INTEGER PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS cine_catalog_source_scan (
                source_id TEXT PRIMARY KEY, cursor INTEGER NOT NULL DEFAULT 0
            );
            CREATE TRIGGER IF NOT EXISTS cine_catalog_insert AFTER INSERT ON content
            WHEN new.type IN ('movie', 'series') BEGIN
                INSERT OR IGNORE INTO cine_catalog_dirty VALUES(new.id);
            END;
            CREATE TRIGGER IF NOT EXISTS cine_catalog_update AFTER UPDATE OF
                title, tmdb_id, release_year, original_title, type, category_id, xtream_id ON content BEGIN
                INSERT OR IGNORE INTO cine_catalog_dirty VALUES(new.id);
            END;
            CREATE TRIGGER IF NOT EXISTS cine_catalog_delete AFTER DELETE ON content BEGIN
                INSERT OR IGNORE INTO cine_catalog_dirty VALUES(old.id);
            END;
            CREATE TRIGGER IF NOT EXISTS cine_catalog_category_update AFTER UPDATE OF
                hidden, playlist_id ON categories BEGIN
                INSERT INTO cine_catalog_source_scan VALUES(old.playlist_id, 0)
                    ON CONFLICT(source_id) DO UPDATE SET cursor = 0;
                INSERT INTO cine_catalog_source_scan VALUES(new.playlist_id, 0)
                    ON CONFLICT(source_id) DO UPDATE SET cursor = 0;
            END;
            CREATE TRIGGER IF NOT EXISTS cine_catalog_source_update AFTER UPDATE OF type, payload ON playlists
            WHEN old.type IS NOT new.type OR old.payload IS NOT new.payload BEGIN
                INSERT INTO cine_catalog_source_scan VALUES(new.id, 0)
                    ON CONFLICT(source_id) DO UPDATE SET cursor = 0;
            END;
        `);
        db.exec(
            'CREATE TABLE IF NOT EXISTS cine_catalog_rules (id INTEGER PRIMARY KEY, version INTEGER NOT NULL)'
        );
        const rules = db
            .prepare('SELECT version FROM cine_catalog_rules WHERE id=1')
            .get() as { version: number } | undefined;
        if (rules?.version !== 4) {
            // Historical manual overrides are retained on disk and never consulted.
            db.exec(`CREATE TRIGGER IF NOT EXISTS cine_catalog_category_name_update
                AFTER UPDATE OF name ON categories WHEN old.name IS NOT new.name BEGIN
                INSERT INTO cine_catalog_source_scan VALUES(new.playlist_id, 0)
                    ON CONFLICT(source_id) DO UPDATE SET cursor = 0;
            END;`);
            db.prepare(
                'UPDATE cine_catalog_state SET cursor=0,seeded=0 WHERE id=1'
            ).run();
            db.prepare(
                'INSERT OR REPLACE INTO cine_catalog_rules VALUES(1,4)'
            ).run();
        }
        db.exec(`CREATE TRIGGER IF NOT EXISTS cine_catalog_artwork_update AFTER UPDATE OF poster_url,rating ON content BEGIN
            INSERT OR IGNORE INTO cine_catalog_dirty VALUES(new.id); END;`);
    })();
}
