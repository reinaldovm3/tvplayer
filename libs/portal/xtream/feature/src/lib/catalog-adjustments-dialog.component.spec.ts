import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TranslateModule } from '@ngx-translate/core';
import { CatalogAdjustmentsDialogComponent } from './catalog-adjustments-dialog.component';
import { syntheticVersion } from './testing/catalog-version.fixture';

describe('catalog correction dialog', () => {
    async function setup() {
        const a = syntheticVersion(),
            b = { ...a, id: 12, xtream_id: 12 };
        const page = { revision: 3, total: 2, items: [a, b] };
        const read = jest.fn().mockResolvedValue(page),
            adjust = jest.fn().mockResolvedValue(undefined);
        TestBed.configureTestingModule({
            imports: [
                CatalogAdjustmentsDialogComponent,
                TranslateModule.forRoot(),
            ],
            providers: [
                provideNoopAnimations(),
                { provide: MAT_DIALOG_DATA, useValue: { read, adjust } },
                { provide: MatDialogRef, useValue: { close: jest.fn() } },
            ],
        });
        const fixture = TestBed.createComponent(
            CatalogAdjustmentsDialogComponent
        );
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        return {
            fixture,
            component: fixture.componentInstance,
            read,
            adjust,
            a,
            b,
        };
    }
    it('requires selection and confirmation and clears selection after a successful correction', async () => {
        const s = await setup();
        expect(s.component.canGroup()).toBe(false);
        const checkboxes = s.fixture.nativeElement.querySelectorAll(
            'input[type=checkbox]'
        ) as NodeListOf<HTMLInputElement>;
        expect(checkboxes).toHaveLength(2);
        checkboxes[0].click();
        checkboxes[1].click();
        s.fixture.detectChanges();
        expect(s.component.canGroup()).toBe(true);
        expect(s.adjust).not.toHaveBeenCalled();
        s.component.pending.set('group');
        s.fixture.detectChanges();
        const confirm = [
            ...s.fixture.nativeElement.querySelectorAll('button'),
        ].find((button: HTMLButtonElement) =>
            button.textContent?.includes('CATALOG_ADJUST.confirm')
        ) as HTMLButtonElement;
        confirm.click();
        await s.fixture.whenStable();
        s.fixture.detectChanges();
        expect(s.adjust).toHaveBeenCalledWith(
            'group',
            expect.objectContaining({ revision: 3 }),
            [s.a, s.b]
        );
        expect(s.component.selected()).toEqual([]);
    });
    it('rejects a stale paginated revision and preserves a failed adjustment for explicit retry', async () => {
        const s = await setup();
        s.component.toggle(s.a);
        s.component.pending.set('separate');
        s.adjust.mockRejectedValueOnce(new Error('Synthetic stale selection'));
        await s.component.apply();
        expect(s.component.failed()).toBe(true);
        expect(s.component.selected()).toHaveLength(1);
        s.read.mockResolvedValueOnce({ revision: 4, total: 3, items: [] });
        await s.component.load('', true);
        expect(s.component.failed()).toBe(true);
        expect(s.component.page()).toBeNull();
        expect(s.component.selected()).toEqual([]);
    });
    it('searches from the first page and retires selections from the previous search', async () => {
        const s = await setup();
        s.component.toggle(s.a);
        await s.component.load('Synthetic');
        expect(s.read).toHaveBeenLastCalledWith('Synthetic', 0);
        expect(s.component.selected()).toEqual([]);
    });
});
