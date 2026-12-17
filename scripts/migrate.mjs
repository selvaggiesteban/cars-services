#!/usr/bin/env node
/**
 * Aplica las migraciones SQL en orden a D1.
 * Uso: node scripts/migrate.mjs --local | --remote
 */
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const remote = process.argv.includes('--remote');
const local = process.argv.includes('--local');
if (!remote && !local) {
  console.error('Indicá --local o --remote');
  process.exit(1);
}

const target = remote ? '--remote' : '--local';
const files = readdirSync('migrations').filter((file) => file.endsWith('.sql')).sort();
if (!files.length) {
  console.error('No hay migraciones en migrations/');
  process.exit(1);
}

for (const file of files) {
  const path = resolve('migrations', file);
  console.log(`\n→ Aplicando ${file} (${remote ? 'remoto' : 'local'})`);
  const wranglerBin = resolve('node_modules', 'wrangler', 'bin', 'wrangler.js');
  const result = spawnSync(
    process.execPath,
    [wranglerBin, 'd1', 'execute', 'cars-services-db', target, `--file=${path}`],
    { stdio: 'inherit', shell: false },
  );
  if (result.status !== 0) {
    console.error(`Falló la migración ${file}. No se aplicaron las siguientes.`, result.error ?? '');
    process.exit(result.status ?? 1);
  }
}

console.log('\n✓ Migraciones aplicadas correctamente.');
