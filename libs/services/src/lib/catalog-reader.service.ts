import { Injectable, inject } from '@angular/core';
import type {
    CatalogQuery,
    CatalogAdjustment,
} from '@iptvnator/shared/interfaces/catalog-index';
import { RuntimeCapabilitiesService } from './runtime-capabilities.service';
import { ParentalLockService } from './parental-lock/parental-lock.service';

/** Optional bridge; portable consumers can fall back when no local index exists. */
@Injectable({ providedIn: 'root' })
export class CatalogReaderService {
    private readonly runtime = inject(RuntimeCapabilitiesService);
    private readonly parental = inject(ParentalLockService);
    get canAdjust(): boolean {
        return (
            this.available &&
            typeof window.electron?.dbCatalogAdjust === 'function'
        );
    }
    async adjust(request: CatalogAdjustment) {
        const bridge = this.canAdjust
            ? window.electron.dbCatalogAdjust
            : undefined;
        if (!bridge || this.parental.withholdsEverything())
            throw new Error('Catalog unavailable');
        await bridge(request);
    }
    get available(): boolean {
        return (
            this.runtime.supportsXtreamSqliteDataSource &&
            typeof window.electron?.dbCatalogPage === 'function'
        );
    }
    async read(request: CatalogQuery) {
        const withheld = { revision: -1, total: 0, items: [] };
        if (this.parental.withholdsEverything()) return withheld;
        const version = this.parental.version();
        const bridge = this.available
            ? window.electron.dbCatalogPage
            : undefined;
        const result = bridge ? await bridge(request) : null;
        return this.parental.withholdsEverything() ||
            this.parental.version() !== version
            ? withheld
            : result;
    }
}
