/** Precompute responsive artwork so first visits never wait for runtime encoding. */
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('public/images/sketches');
for (const file of (await readdir(directory)).filter(file => file.endsWith('.jpg'))) {
    for (const width of [750, 1376]) {
        const target = path.join(directory, file.replace(/\.jpg$/, `-${width}.webp`));
        await sharp(path.join(directory, file)).resize({ width }).webp({ quality: 65, effort: 5 }).toFile(target);
        console.log(`${path.basename(target)}: ${(await stat(target)).size} bytes`);
    }
}
