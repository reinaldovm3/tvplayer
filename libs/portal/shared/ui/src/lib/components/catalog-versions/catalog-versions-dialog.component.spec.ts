import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TranslateModule } from '@ngx-translate/core';
import {
    classifyCatalogEntry,
    type CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';
import {
    CatalogVersionsDialogComponent,
    type CatalogVersionsDialogData,
} from './catalog-versions-dialog.component';

function row(
    id: number,
    language: 'dubbed' | 'subtitled' | 'unknown'
): CatalogWork {
    return {
        id,
        category_id: 1,
        xtream_id: id,
        source_id: 'synthetic',
        source_name: 'Synthetic source',
        work_id: 'work',
        title: `Synthetic Journey ${id}`,
        poster_url: null,
        rating: null,
        added: null,
        versionCount: 3,
        traits: [],
        evidence: {
            ...classifyCatalogEntry({
                sourceId: 'synthetic',
                providerId: id,
                kind: 'movie',
                title: 'Synthetic Journey',
                year: 2024,
            }),
            language,
            quality: 1080,
        },
    };
}
const initial: CatalogVersionsDialogData['initial'] = {
    revision: 1,
    total: 3,
    items: [
        {
            ...row(1, 'dubbed'),
            streamTraits: {
                quality: 720,
                audioLanguage: 'pt',
                videoCodec: 'HEVC',
            },
        },
        row(2, 'subtitled'),
        row(3, 'unknown'),
    ],
};

@Component({
    imports: [MatDialogModule],
    template: '<button (click)="open()">Choose version</button>',
})
class HostComponent {
    readonly dialogs = inject(MatDialog);
    readonly read = jest.fn().mockResolvedValue(initial);
    ref?: ReturnType<MatDialog['open']>;
    open() {
        this.ref = this.dialogs.open(CatalogVersionsDialogComponent, {
            width: '620px',
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: '90dvh',
            autoFocus: 'first-tabbable',
            restoreFocus: true,
            data: { initial, read: this.read },
        });
    }
}

describe('reusable catalog version dialog', () => {
    async function setup() {
        TestBed.configureTestingModule({
            imports: [HostComponent, TranslateModule.forRoot()],
            providers: [provideNoopAnimations()],
        });
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();
        const trigger = fixture.nativeElement.querySelector(
            'button'
        ) as HTMLButtonElement;
        trigger.focus();
        trigger.click();
        fixture.detectChanges();
        await fixture.whenStable();
        TestBed.tick();
        return {
            fixture,
            host: fixture.componentInstance,
            trigger,
            dialog: document.querySelector(
                'app-catalog-versions-dialog'
            ) as HTMLElement,
        };
    }
    afterEach(() => {
        TestBed.inject(MatDialog).closeAll();
    });
    it('renders actual language groups, source and variant IDs, with Material focus trapping and narrow viewport bounds', async () => {
        const s = await setup();
        expect(s.dialog.querySelectorAll('h3')).toHaveLength(3);
        expect(s.dialog.textContent).toContain('Synthetic source');
        expect(s.dialog.textContent).toContain('Synthetic Journey');
        expect(s.dialog.textContent).not.toContain('CATALOG_VERSIONS.claims');
        expect(
            document
                .querySelector('[role="dialog"]')
                ?.contains(document.activeElement)
        ).toBe(true);
        expect(document.querySelector('.cdk-focus-trap-anchor')).not.toBeNull();
        const pane = document.querySelector('.cdk-overlay-pane') as HTMLElement;
        expect(pane.style.maxWidth).toBe('calc(100vw - 24px)');
        expect(pane.style.maxHeight).toBe('90dvh');
        expect(s.host.read).not.toHaveBeenCalled();
    });
    it('keeps loaded stream attributes on their version without changing language groups', async () => {
        const s = await setup();
        const [loaded, other] = s.dialog.querySelectorAll('button.version');
        expect(loaded.textContent).toContain('720p');
        expect(loaded.textContent).toContain(' PT');
        expect(loaded.textContent).toContain('HEVC');
        expect(loaded.textContent).not.toContain('1080p');
        expect(other.textContent).toContain('1080p');
        expect(other.textContent).not.toContain('HEVC');
    });
    it('Escape cancels and restores the trigger focus without a selected version', async () => {
        const s = await setup(),
            closed = jest.fn();
        s.host.ref?.afterClosed().subscribe(closed);
        document.activeElement?.dispatchEvent(
            new KeyboardEvent('keydown', {
                key: 'Escape',
                keyCode: 27,
                bubbles: true,
            })
        );
        s.fixture.detectChanges();
        await s.fixture.whenStable();
        TestBed.tick();
        expect(closed).toHaveBeenCalledWith(undefined);
        expect(document.activeElement).toBe(s.trigger);
    });
    it('selects a precise original variant and closes without starting playback itself', async () => {
        const s = await setup(),
            closed = jest.fn();
        s.host.ref?.afterClosed().subscribe(closed);
        (
            s.dialog.querySelectorAll('button.version')[1] as HTMLButtonElement
        ).click();
        s.fixture.detectChanges();
        await s.fixture.whenStable();
        TestBed.tick();
        expect(closed).toHaveBeenCalledWith(initial.items[1]);
    });
    it('appends bounded pages and closes on an invalidated revision', async () => {
        const s = await setup();
        const component = s.host.ref
            ?.componentInstance as CatalogVersionsDialogComponent;
        s.host.read.mockResolvedValue({ revision: 2, total: 3, items: [] });
        const closed = jest.fn();
        s.host.ref?.afterClosed().subscribe(closed);
        await component.load();
        s.fixture.detectChanges();
        await s.fixture.whenStable();
        TestBed.tick();
        expect(s.host.read).toHaveBeenCalledWith(3);
        expect(closed).toHaveBeenCalledWith(undefined);
    });
});
