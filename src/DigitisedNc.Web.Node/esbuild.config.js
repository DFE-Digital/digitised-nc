import { build } from 'esbuild';
import { sassPlugin } from 'esbuild-sass-plugin';
import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'out');
const destination = join(root, '../DigitisedNc.Web/wwwroot/frontend');
const modules = join(root, 'node_modules');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

await build({
  absWorkingDir: root,
  entryPoints: ['scripts/app.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  outfile: join(output, 'js/app.js'),
  logLevel: 'info'
});

await build({
  absWorkingDir: root,
  entryPoints: ['styles/scss/application.scss'],
  bundle: true,
  minify: true,
  outfile: join(output, 'css/application.css'),
  assetNames: '../assets/fonts/[name]-[hash]',
  loader: { '.woff2': 'file', '.woff': 'file' },
  external: ['/frontend/*'],
  plugins: [sassPlugin({
    loadPaths: [modules],
    quietDeps: true,
    silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'legacy-js-api']
  })],
  logLevel: 'info'
});

await cp(join(modules, 'govuk-frontend/dist/govuk/assets'), join(output, 'assets/govuk'), { recursive: true });
await cp(join(modules, 'dfe-frontend/packages/assets'), join(output, 'assets/dfe'), { recursive: true });
await mkdir(join(output, 'licences'), { recursive: true });
await cp(join(root, 'THIRD-PARTY-NOTICES.txt'), join(output, 'licences/govuk-frontend.txt'));
for (const [name, licence] of [
  ['dfe-frontend', 'LICENSE'],
  ['@fontsource/inter', 'LICENSE']
]) {
  await cp(join(modules, name, licence), join(output, 'licences', `${name.replaceAll('/', '-')}.txt`));
}

await rm(destination, { recursive: true, force: true });
await mkdir(dirname(destination), { recursive: true });
await cp(output, destination, { recursive: true });
console.log('Frontend assets built in DigitisedNc.Web/wwwroot/frontend.');