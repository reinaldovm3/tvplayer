import { readCatalogPage } from '@iptvnator/shared/database/catalog-index';
import type { CatalogQuery } from '@iptvnator/shared/interfaces/catalog-index';
import { isParentalLockActive } from '../parental-lock-state';
import { getWorkerSqlite } from '../../workers/database.worker-connection';

export function getCatalogPage(request: CatalogQuery) {
    return readCatalogPage(getWorkerSqlite(), request, isParentalLockActive());
}
