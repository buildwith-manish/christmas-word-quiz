// Renders every art component in src/art to /tmp/art/<Name>.svg (for a quick contact-sheet check).
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const dir = path.resolve('src/art');
const only = process.argv.slice(2);
fs.mkdirSync('/tmp/art', {recursive: true});
(async () => {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.tsx') || f.startsWith('_')) continue;
    const name = f.replace('.tsx', '');
    if (only.length && !only.includes(name)) continue;
    const mod = await import(path.join(dir, f));
    const C = mod[name] as React.FC<{size?: number}>;
    const svg = renderToStaticMarkup(<C size={200} />).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    fs.writeFileSync(`/tmp/art/${name}.svg`, svg);
  }
})();
