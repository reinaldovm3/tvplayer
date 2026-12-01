import { openNodeSqlite } from '../testing/node-sqlite-connection';
import {
    classifyCatalogEntry,
    type CatalogQuery,
} from '@iptvnator/shared/interfaces/catalog-index';
import { ensureCatalogIndexSchema } from './catalog-index-schema';
import { createCatalogIndexStore } from './catalog-index-store';
import { readCatalogPage } from './catalog-index-query';

function setup() {
    const db = openNodeSqlite(':memory:');
    db.exec(`CREATE TABLE playlists(id TEXT PRIMARY KEY,name TEXT,type TEXT,payload TEXT);
        CREATE TABLE categories(id INTEGER PRIMARY KEY,playlist_id TEXT,name TEXT,type TEXT,xtream_id INTEGER,hidden INTEGER DEFAULT 0,locked INTEGER DEFAULT 0);
        CREATE TABLE content(id INTEGER PRIMARY KEY,category_id INTEGER,xtream_id INTEGER,type TEXT,title TEXT,original_title TEXT,tmdb_id INTEGER,release_year INTEGER,poster_url TEXT,rating TEXT,added TEXT);
        INSERT INTO playlists VALUES('a','Synthetic A','xtream',NULL),('b','Synthetic B','xtream',NULL),('s','Synthetic S','stalker',NULL);
        INSERT INTO categories(id,playlist_id) VALUES(1,'a'),(2,'b'),(3,'s'),(4,'a');
        INSERT INTO content(id,category_id,xtream_id,type,title,release_year,rating,added) VALUES
        (1,1,11,'movie','Synthetic Journey [DUB][1080P]',2024,'8','100'),
        (2,2,12,'movie','Synthetic Journey [L][4K][HDR]',2024,'7','200'),
        (3,3,13,'movie','Synthetic Journey [DUB][4K]',2024,'9','300'),
        (4,4,11,'movie','Synthetic Journey [DUB][1080P]',2024,'8','100'),
        (5,1,15,'movie','Synthetic Journey [DVR]',2024,'6','50'),
        (6,1,16,'movie','Synthetic Unknown',NULL,NULL,NULL),
        (7,1,17,'movie','Synthetic Unknown',NULL,NULL,NULL),
        (8,1,18,'series','Synthetic Journey [DUB]',2024,NULL,NULL),
        (9,2,19,'series','Synthetic Journey [L]',2024,NULL,NULL);`);
    ensureCatalogIndexSchema(db);
    const store = createCatalogIndexStore(db, classifyCatalogEntry);
    const finish = () => {
        for (let i = 0; i < 100; i++) if (!store.batch(3).pending) return;
        throw new Error('Index did not settle');
    };
    const read = (query: Partial<CatalogQuery> = {}, locked = false) =>
        readCatalogPage(
            db,
            { sourceIds: ['a', 'b'], kind: 'movie', ...query },
            locked
        );
    return { db, store, finish, read };
}

describe('bounded, permission-filtered catalog reader on real SQLite', () => {
    it('names the work of exact original identities under the same permissions', () => {
        const { db, finish, read } = setup();
        try {
            finish();
            const identities = [
                { sourceId: 'a', providerId: 11 },
                { sourceId: 'b', providerId: 12 },
                { sourceId: 'a', providerId: 15 },
            ];
            const page = read({ identities, limit: 100 });
            const work = new Map(
                page?.items.map((row) => [row.xtream_id, row.work_id])
            );
            // Category copies of one version are a single answer.
            expect(page?.total).toBe(3);
            expect(work.get(11)).toBe(work.get(12));
            expect(work.get(15)).not.toBe(work.get(11));
            db.exec('UPDATE categories SET locked=1 WHERE id=2');
            expect(read({ identities, limit: 100 }, true)?.total).toBe(2);
            expect(() =>
                read({ identities: [{ sourceId: 'x', providerId: 1 }] })
            ).toThrow('Invalid catalog identities');
        } finally {
            db.close();
        }
    });
    it('repairs existing sparse projections by bounded rescan, without changing original rows', () => {
        const { db, finish, read } = setup();
        try {
            finish();
            db.exec(
                "UPDATE content SET release_year=NULL,poster_url='https://art.example.test/shared.jpg',rating='7' WHERE id IN (1,2,4)"
            );
            finish();
            expect(
                read({ anchor: { sourceId: 'a', providerId: 11 } })?.total
            ).toBe(2);
            const before = db
                .prepare('SELECT * FROM content ORDER BY id')
                .all();
            db.exec('UPDATE cine_catalog_rules SET version=1');
            ensureCatalogIndexSchema(db);
            expect(read()).toBeNull();
            finish();
            expect(
                db.prepare('SELECT * FROM content ORDER BY id').all()
            ).toEqual(before);
            expect(
                read({ anchor: { sourceId: 'a', providerId: 11 } })?.total
            ).toBe(2);
            db.exec(
                "UPDATE content SET poster_url='https://art.example.test/different.jpg' WHERE id=2"
            );
            finish();
            expect(
                read({ anchor: { sourceId: 'a', providerId: 11 } })?.total
            ).toBe(1);
        } finally {
            db.close();
        }
    });
    it('ignores rule 3 overrides without changing them and refreshes category metadata after a rename', () => {
        const { db, finish, read } = setup();
        try {
            finish();
            db.exec(`CREATE TABLE cine_catalog_override (
                version_key TEXT PRIMARY KEY, group_id TEXT NOT NULL, guard TEXT NOT NULL
            );
            INSERT INTO cine_catalog_override
            SELECT version_key, 'historical-separation',
                json_array(json_extract(evidence,'$.title'),json_extract(evidence,'$.year'),
                    json_extract(evidence,'$.tmdbId'),json_extract(evidence,'$.originalTitle'),json_extract(evidence,'$.edition'))
            FROM cine_catalog_entry WHERE content_id=1;
            UPDATE cine_catalog_rules SET version=3;`);
            const overrides = db.prepare('SELECT * FROM cine_catalog_override');
            const before = overrides.all();
            ensureCatalogIndexSchema(db);
            expect(read()).toBeNull();
            finish();
            expect(
                read({ anchor: { sourceId: 'a', providerId: 11 } })?.total
            ).toBe(2);
            expect(overrides.all()).toEqual(before);

            db.exec(
                "UPDATE categories SET name='Filmes Legendados 4K' WHERE id=1"
            );
            expect(read()).toBeNull();
            finish();
            expect(
                read({ anchor: { sourceId: 'a', providerId: 16 } })?.items[0]
                    .evidence
            ).toMatchObject({ language: 'subtitled', quality: 2160 });
            expect(
                read({ anchor: { sourceId: 'a', providerId: 11 } })?.items[0]
                    .evidence
            ).toMatchObject({ language: 'dubbed', quality: 1080 });
            expect(overrides.all()).toEqual(before);
        } finally {
            db.close();
        }
    });
    it('falls back until complete and whenever a projection entry is missing or dirty', () => {
        const { db, finish, read } = setup();
        try {
            expect(read()).toBeNull();
            finish();
            expect(read()?.total).toBe(4);
            db.prepare(
                'DELETE FROM cine_catalog_entry WHERE content_id=1'
            ).run();
            expect(read()).toBeNull();
        } finally {
            db.close();
        }
    });
    it('groups conservative identities, keeps real trait tuples, deduplicates category copies and retains casing in raw titles', () => {
        const { db, finish, read } = setup();
        try {
            finish();
            const page = read()!;
            const work = page.items.find((row) => row.versionCount === 2)!;
            expect(work.traits).toEqual(
                expect.arrayContaining([
                    { language: 'dubbed', quality: 1080, dynamicRange: [] },
                    {
                        language: 'subtitled',
                        quality: 2160,
                        dynamicRange: ['HDR'],
                    },
                ])
            );
            expect(work.traits).not.toContainEqual(
                expect.objectContaining({ language: 'dubbed', quality: 2160 })
            );
            expect(
                page.items.filter((row) => row.title === 'Synthetic Unknown')
            ).toHaveLength(2);
            expect(
                page.items.find((row) => row.title.includes('DVR'))?.evidence
                    .language
            ).toBe('unknown');
            expect(
                read({ sourceIds: ['a'] })?.items.every(
                    (row) => row.source_id === 'a'
                )
            ).toBe(true);
            expect(read({ sourceIds: ['s'] })?.total).toBe(0);
        } finally {
            db.close();
        }
    });
    it('filters lock/visibility/enabled source before totals, badges and version options, even with pending scans', () => {
        const { db, finish, read } = setup();
        try {
            finish();
            db.prepare('UPDATE categories SET locked=1 WHERE id=2').run();
            const query = { anchor: { sourceId: 'a', providerId: 11 } };
            expect(read(query, true)?.total).toBe(1);
            expect(
                read({}, true)?.items.find((row) => row.xtream_id === 11)
                    ?.traits
            ).toEqual([
                { language: 'dubbed', quality: 1080, dynamicRange: [] },
            ]);
            db.prepare('UPDATE categories SET hidden=1 WHERE id=2').run();
            expect(read()).toBeNull();
            finish();
            expect(read(query)?.total).toBe(1);
            db.prepare(
                `UPDATE playlists SET payload='{"xtreamContentTypes":["series"]}' WHERE id='a'`
            ).run();
            expect(read()).toBeNull();
            finish();
            expect(read()?.total).toBe(0);
        } finally {
            db.close();
        }
    });
    it('paginates works and version lists coherently and revalidates exact selected rows after source edits', () => {
        const { db, finish, read } = setup();
        try {
            finish();
            const first = read({ limit: 2, sort: 'name-asc' })!,
                second = read({ limit: 2, offset: 2, sort: 'name-asc' })!;
            expect(first.total).toBe(4);
            expect(second.total).toBe(4);
            expect(
                new Set(
                    [...first.items, ...second.items].map((row) => row.work_id)
                ).size
            ).toBe(4);
            const query = { anchor: { sourceId: 'a', providerId: 11 } };
            const versions = read({ ...query, limit: 1 })!;
            expect(versions.total).toBe(2);
            expect(versions.items[0].xtream_id).toBe(11);
            expect(
                read({ ...query, limit: 1, offset: 1 })?.items[0].xtream_id
            ).toBe(12);
            expect(read({ ...query, versionId: 2 })?.items[0].source_id).toBe(
                'b'
            );
            db.prepare('DELETE FROM content WHERE id=2').run();
            expect(read({ ...query, versionId: 2 })).toBeNull();
            finish();
            expect(read({ ...query, versionId: 2 })?.total).toBe(0);
        } finally {
            db.close();
        }
    });
    it('keeps series variants as provider series identities and respects category/search/rating filters', () => {
        const { db, finish, read } = setup();
        try {
            finish();
            expect(read({ kind: 'series' })?.items[0].versionCount).toBe(2);
            expect(
                read({
                    kind: 'series',
                    anchor: { sourceId: 'a', providerId: 18 },
                })?.items.map((row) => row.xtream_id)
            ).toEqual([18, 19]);
            expect(read({ categoryId: 2, minRating: 8 })?.total).toBe(0);
            expect(read({ query: '[DVR]' })?.items[0].xtream_id).toBe(15);
            expect(() => read({ sourceIds: [] })).toThrow(
                'Invalid catalog scope'
            );
        } finally {
            db.close();
        }
    });
});
