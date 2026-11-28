import { Pipe, PipeTransform } from '@angular/core';

import { categoryDisplayLabel } from '@iptvnator/portal/shared/util';
export { categoryDisplayLabel } from '@iptvnator/portal/shared/util';

@Pipe({ name: 'categoryDisplayLabel' })
export class CategoryDisplayLabelPipe implements PipeTransform {
    transform(name: string): string {
        return categoryDisplayLabel(name);
    }
}
