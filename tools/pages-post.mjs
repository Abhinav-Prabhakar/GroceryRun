import { writeFile, copyFile } from 'node:fs/promises';

// GitHub Pages: serve from main / docs. No Jekyll, and a soft 404.
await writeFile('docs/.nojekyll', '');
await copyFile('docs/index.html', 'docs/404.html');
console.log('pages: docs/.nojekyll + docs/404.html');
