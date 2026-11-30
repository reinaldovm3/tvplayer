import type Database from 'better-sqlite3';
import {
    createCatalogIndexStore,
    ensureCatalogIndexSchema,
} from '@iptvnator/shared/database/catalog-index';
import { classifyCatalogEntry } from '@iptvnator/shared/interfaces/catalog-index';

/** Background projection only: no renderer contract or catalog routing changes. */
export function createCatalogIndexBuild(getSqlite: () => Database.Database) {
    let store: ReturnType<typeof createCatalogIndexStore> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let rebuildRequested = false;
    let failures = 0;

    function schedule(delay: number): void {
        if (timer || stopped) return;
        timer = setTimeout(tick, delay);
        timer.unref();
    }

    function tick(): void {
        timer = undefined;
        try {
            if (!store) {
                const db = getSqlite();
                ensureCatalogIndexSchema(db);
                store = createCatalogIndexStore(db, classifyCatalogEntry);
            }
            if (rebuildRequested) {
                store.rebuild();
                rebuildRequested = false;
            }
            const result = store.batch(250);
            failures = 0;
            // Timers yield to worker requests, including while an import awaits a checkpoint.
            schedule(result.pending ? 10 : 5000);
        } catch {
            // No SQL/error payload, title, path or bound value reaches logs.
            console.warn(
                '[DB Worker] Catalog index batch failed; legacy catalog remains available.'
            );
            failures++;
            if (failures < 3) schedule(5000);
            else stopped = true; // A new worker can retry durable queued work.
        }
    }

    return {
        start: () => schedule(3000),
        rebuild: () => {
            rebuildRequested = true;
            schedule(3000);
        },
        stop: () => {
            stopped = true;
            if (timer) clearTimeout(timer);
            timer = undefined;
        },
    };
}
