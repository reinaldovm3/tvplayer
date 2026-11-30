import {
    readCatalogPage,
    adjustCatalog,
} from '@iptvnator/shared/database/catalog-index';
import type {
    CatalogQuery,
    CatalogAdjustment,
} from '@iptvnator/shared/interfaces/catalog-index';
import { isParentalLockActive } from '../parental-lock-state';
import { getWorkerSqlite } from '../../workers/database.worker-connection';

export function getCatalogPage(request: CatalogQuery) {
    return readCatalogPage(getWorkerSqlite(), request, isParentalLockActive());
}

export function applyCatalogAdjustment(request: CatalogAdjustment) {
    adjustCatalog(getWorkerSqlite(), request, isParentalLockActive());
}
