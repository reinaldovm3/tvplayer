import fs from 'node:fs/promises';
import sharp from 'sharp';

// Rasterize the approved symbol unchanged, retaining its transparent padding.
const source = 'apps/web/src/assets/brand/cinesession-symbol.svg';
const destination = 'apps/electron-backend/src/assets';
const sizes = [16, 24, 32, 48, 64, 128, 256];
const frames = await Promise.all(
    sizes.map((size) =>
        sharp(source, { density: 384 }).resize(size, size).png().toBuffer()
    )
);
const header = Buffer.alloc(6 + 16 * frames.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach((frame, index) => {
    const position = 6 + index * 16;
    header[position] = sizes[index] % 256;
    header[position + 1] = sizes[index] % 256;
    header.writeUInt16LE(1, position + 4);
    header.writeUInt16LE(32, position + 6);
    header.writeUInt32LE(frame.length, position + 8);
    header.writeUInt32LE(offset, position + 12);
    offset += frame.length;
});
await fs.mkdir(destination, { recursive: true });
await fs.writeFile(
    `${destination}/cine-session.ico`,
    Buffer.concat([header, ...frames])
);
await fs.writeFile(`${destination}/cine-session.png`, frames.at(-1));
console.log(`Generated Cine Session PNG and ICO (${sizes.join(', ')} px).`);
