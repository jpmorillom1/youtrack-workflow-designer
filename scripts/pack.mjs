import {createRequire} from 'node:module';
import {existsSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const {bestzip} = require('bestzip');

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');
const zipName = 'workflow-designer.zip';
const zipPath = path.join(rootDir, zipName);

if (!existsSync(distDir)) {
  console.error('No existe dist/. Corre "npm run build" primero.');
  process.exit(1);
}

rmSync(zipPath, {force: true});

await bestzip({source: '*', destination: zipPath, cwd: distDir});

console.log(`Creado ${zipName}`);
