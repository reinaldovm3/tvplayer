import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import test from 'node:test';

test('Windows ICO contains valid square PNG frames at all shell sizes', async () => {
    const ico = fs.readFileSync(
        'apps/electron-backend/src/assets/cine-session.ico'
    );
    const sizes = [16, 24, 32, 48, 64, 128, 256];
    assert.equal(ico.readUInt16LE(0), 0);
    assert.equal(ico.readUInt16LE(2), 1);
    assert.equal(ico.readUInt16LE(4), sizes.length);
    for (const [index, size] of sizes.entries()) {
        const entry = 6 + index * 16;
        assert.equal(ico[entry] || 256, size);
        assert.equal(ico[entry + 1] || 256, size);
        assert.equal(ico.readUInt16LE(entry + 6), 32);
        const offset = ico.readUInt32LE(entry + 12);
        const length = ico.readUInt32LE(entry + 8);
        const image = await sharp(
            ico.subarray(offset, offset + length)
        ).metadata();
        assert.equal(image.format, 'png');
        assert.equal(image.width, size);
        assert.equal(image.height, size);
        assert.equal(image.hasAlpha, true);
    }
    const png = fs.readFileSync(
        'apps/electron-backend/src/assets/cine-session.png'
    );
    const original = await sharp(
        'apps/web/src/assets/brand/cinesession-symbol.svg',
        { density: 384 }
    )
        .resize(256, 256)
        .png()
        .toBuffer();
    assert.deepEqual(
        png,
        original,
        'Raster export must retain the original artwork'
    );
});
