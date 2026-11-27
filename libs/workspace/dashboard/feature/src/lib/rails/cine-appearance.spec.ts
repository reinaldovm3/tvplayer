import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { PlaylistMeta } from '@iptvnator/shared/interfaces';
import {
    DashboardAmbientDirective,
    sampleArtworkColor,
} from './dashboard-ambient.directive';
import { cineLibraryPath } from './cine-library.component';

@Component({
    imports: [DashboardAmbientDirective],
    template:
        '<section [libDashboardAmbient]="url()" [ambientEnabled]="enabled()"></section>',
})
class AmbientHost {
    readonly url = signal<string | null>(
        'https://artwork.example.test/poster.png'
    );
    readonly enabled = signal(true);
}

describe('Cine Session appearance', () => {
    it('samples artwork instead of deriving a colour from the title', () => {
        expect(
            sampleArtworkColor(
                new Uint8ClampedArray([
                    0, 0, 0, 255, 255, 255, 255, 255, 20, 30, 40, 0, 200, 60,
                    40, 255, 100, 80, 60, 255,
                ])
            )
        ).toBe('rgba(150, 70, 50, 0.22)');
        expect(sampleArtworkColor(new Uint8ClampedArray(16))).toBeNull();
    });

    it('clears the ambient colour immediately when disabled and ignores a stale load', () => {
        const images: {
            onload: (() => void) | null;
            onerror: (() => void) | null;
            removeAttribute: jest.Mock;
        }[] = [];
        const originalImage = window.Image;
        window.Image = jest.fn().mockImplementation(() => {
            const image = {
                onload: null,
                onerror: null,
                removeAttribute: jest.fn(),
            };
            images.push(image);
            return image;
        });
        const context = jest
            .spyOn(HTMLCanvasElement.prototype, 'getContext')
            .mockReturnValue({
                drawImage: jest.fn(),
                getImageData: () => ({
                    data: new Uint8ClampedArray([80, 120, 200, 255]),
                }),
            } as unknown as CanvasRenderingContext2D);
        try {
            const fixture = TestBed.createComponent(AmbientHost);
            fixture.detectChanges();
            const section = fixture.nativeElement.querySelector(
                'section'
            ) as HTMLElement;
            const loaded = images[0].onload;
            if (!loaded) throw new Error('Expected an artwork load callback');
            loaded();
            expect(section.style.getPropertyValue('--cine-ambient')).toContain(
                '80, 120, 200'
            );
            fixture.componentInstance.enabled.set(false);
            fixture.detectChanges();
            expect(section.style.getPropertyValue('--cine-ambient')).toBe('');
            loaded();
            expect(section.style.getPropertyValue('--cine-ambient')).toBe('');
            fixture.destroy();
        } finally {
            window.Image = originalImage;
            context.mockRestore();
        }
    });

    it('enters the existing provider route for each kind and preserves M3U navigation', () => {
        const base = {
            _id: 'synthetic-source',
            title: 'Demo source',
        } as PlaylistMeta;
        const xtream = {
            ...base,
            serverUrl: 'https://portal.example.test',
            username: 'synthetic-user',
            password: 'synthetic-password',
        };
        const stalker = {
            ...base,
            portalUrl: 'https://portal.example.test',
            macAddress: '00:00:00:00:00:00',
        };
        expect(cineLibraryPath(xtream, 'movie')).toEqual([
            '/workspace',
            'xtreams',
            base._id,
            'vod',
        ]);
        expect(cineLibraryPath(xtream, 'series')).toEqual([
            '/workspace',
            'xtreams',
            base._id,
            'series',
        ]);
        expect(cineLibraryPath(stalker, 'live')).toEqual([
            '/workspace',
            'stalker',
            base._id,
            'itv',
        ]);
        expect(cineLibraryPath(base, 'movie')).toEqual([
            '/workspace',
            'playlists',
            base._id,
            'all',
        ]);
    });
});
