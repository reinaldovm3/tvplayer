import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { SettingsStore } from '@iptvnator/services';
import { CineHomeHeaderComponent } from './cine-home-header.component';

describe('Home appearance preference safety', () => {
    it('never writes default settings over an unreadable saved profile', async () => {
        const settings = {
            dashboardAmbientColors: signal(true),
            storageFailure: signal<'load' | null>('load'),
            updateSettings: jest.fn().mockResolvedValue(undefined),
        };
        TestBed.configureTestingModule({
            imports: [CineHomeHeaderComponent, TranslateModule.forRoot()],
            providers: [{ provide: SettingsStore, useValue: settings }],
        });
        const fixture = TestBed.createComponent(CineHomeHeaderComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('button').disabled).toBe(
            true
        );
        await fixture.componentInstance.toggleAmbient();
        expect(settings.updateSettings).not.toHaveBeenCalled();
        settings.storageFailure.set(null);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('button').disabled).toBe(
            false
        );
        await fixture.componentInstance.toggleAmbient();
        expect(settings.updateSettings).toHaveBeenCalledWith({
            dashboardAmbientColors: false,
        });
    });
});
