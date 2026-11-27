import { Directive, ElementRef, effect, inject, input } from '@angular/core';

/** Average only usable artwork pixels; never derives an invented title colour. */
export function sampleArtworkColor(pixels: Uint8ClampedArray): string | null {
    let red = 0,
        green = 0,
        blue = 0,
        count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
        const max = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
        if (
            pixels[i + 3] < 128 ||
            max < 30 ||
            Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) > 235
        )
            continue;
        red += pixels[i];
        green += pixels[i + 1];
        blue += pixels[i + 2];
        count++;
    }
    return count
        ? `rgba(${Math.round(red / count)}, ${Math.round(green / count)}, ${Math.round(blue / count)}, 0.22)`
        : null;
}

@Directive({ selector: '[libDashboardAmbient]' })
export class DashboardAmbientDirective {
    readonly libDashboardAmbient = input<string | null | undefined>(null);
    readonly ambientEnabled = input(true);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

    constructor() {
        effect((onCleanup) => {
            const style = this.host.nativeElement.style;
            style.removeProperty('--cine-ambient');
            const url = this.libDashboardAmbient();
            if (!this.ambientEnabled() || !url) return;
            // Separate CORS request: failure must never hide the displayed artwork.
            const image = new Image();
            let cancelled = false;
            image.crossOrigin = 'anonymous';
            image.referrerPolicy = 'no-referrer';
            image.onload = () => {
                if (cancelled) return;
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = canvas.height = 16;
                    const context = canvas.getContext('2d', {
                        willReadFrequently: true,
                    });
                    if (!context) return;
                    context.drawImage(image, 0, 0, 16, 16);
                    const color = sampleArtworkColor(
                        context.getImageData(0, 0, 16, 16).data
                    );
                    if (color) style.setProperty('--cine-ambient', color);
                } catch {
                    /* CORS, corrupt or unreadable art: neutral fallback. */
                }
            };
            image.onerror = () => {
                /* Optional decoration; no URL logging. */
            };
            image.src = url;
            onCleanup(() => {
                cancelled = true;
                image.onload = image.onerror = null;
                image.removeAttribute('src');
                style.removeProperty('--cine-ambient');
            });
        });
    }
}
