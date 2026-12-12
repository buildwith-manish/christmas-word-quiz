// Renders review stills of chosen moments: node scripts/dontsay-stills.mjs <outDir>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import chromium from '@sparticuz/chromium';
import path from 'node:path';

const out = process.argv[2] ?? 'out';
const frames = JSON.parse(process.argv[3]);
const browserExecutable = await chromium.executablePath();
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: 'swangle'};
const composition = await selectComposition({serveUrl, id: 'ChristmasDontSay', browserExecutable, chromiumOptions});
for (const [name, frame] of Object.entries(frames)) {
  await renderStill({serveUrl, composition, frame, output: path.join(out, `${name}.png`), scale: 0.5, browserExecutable, chromiumOptions});
  console.log(name);
}
