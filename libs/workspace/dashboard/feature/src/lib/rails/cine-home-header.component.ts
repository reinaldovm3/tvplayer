import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    signal,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SettingsStore } from '@iptvnator/services';

@Component({
    selector: 'lib-cine-home-header',
    imports: [MatButton, MatIcon, TranslatePipe],
    template: `
        <header class="cine-home-header">
            <div>
                <h1>{{ 'CINE.HOME_TITLE' | translate }}</h1>
            </div>
            <button
                mat-button
                type="button"
                (click)="toggleAmbient()"
                [disabled]="saving() || unavailable()"
                [attr.aria-pressed]="ambientEnabled()"
                data-test-id="cine-ambient-toggle"
            >
                <mat-icon aria-hidden="true">palette</mat-icon>
                {{ 'CINE.AMBIENT' | translate }}
                · {{ (ambientEnabled() ? 'CINE.ON' : 'CINE.OFF') | translate }}
            </button>
        </header>
        @if (saveFailed() || unavailable()) {
            <p role="status">{{ 'TMDB_MATCH.SAVE_ERROR' | translate }}</p>
        }
    `,
    styleUrl: './cine-home-header.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CineHomeHeaderComponent {
    private readonly settings = inject(SettingsStore);
    readonly ambientEnabled = computed(
        () => this.settings.dashboardAmbientColors?.() !== false
    );
    readonly saving = signal(false);
    readonly saveFailed = signal(false);
    readonly unavailable = computed(
        () => this.settings.storageFailure?.() === 'load'
    );

    async toggleAmbient(): Promise<void> {
        if (this.saving() || this.unavailable()) return;
        const previous = this.ambientEnabled();
        this.saving.set(true);
        this.saveFailed.set(false);
        try {
            await this.settings.updateSettings({
                dashboardAmbientColors: !previous,
            });
        } catch {
            // Retain the visible choice and surface the failure; no source data in logs.
            this.saveFailed.set(true);
        } finally {
            this.saving.set(false);
        }
    }
}
