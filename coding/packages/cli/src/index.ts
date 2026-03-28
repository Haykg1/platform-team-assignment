#!/usr/bin/env node
import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';
import Table from 'cli-table3';

function readFileSafe(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf8').trim();
  } catch {
    return null;
  }
}

function getEnginesNode(pkgPath: string): string | null {
  try {
    const raw = fs.readFileSync(pkgPath, 'utf8');
    const pkg = JSON.parse(raw) as { engines?: { node?: string } };
    const node = pkg.engines?.node;
    return node?.trim() || null;
  } catch {
    return null;
  }
}

/** Extract a representative major version number from engines string (first integer found). */
function majorFromEngines(engines: string | null): number | null {
  if (!engines) return null;
  const m = engines.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : null;
}

function majorFromVersionFile(content: string | null): number | null {
  if (!content) return null;
  const line = content.split('\n')[0]?.trim() || '';
  const m = line.match(/v?(\d+)/);
  return m ? parseInt(m[1], 10) : null;
}

type RowStatus = 'OK' | 'No version specified' | 'CONFLICT';

function resolveStatus(
  engines: string | null,
  nvmrc: string | null,
  nodeVersion: string | null
): RowStatus {
  const hasAny = !!(engines || nvmrc || nodeVersion);
  if (!hasAny) return 'No version specified';

  const majors = [
    majorFromEngines(engines),
    majorFromVersionFile(nvmrc),
    majorFromVersionFile(nodeVersion),
  ].filter((n): n is number => n !== null);

  if (majors.length <= 1) return 'OK';

  const first = majors[0];
  const conflict = majors.some((m) => m !== first);
  return conflict ? 'CONFLICT' : 'OK';
}

function collectPackageJsonDirs(root: string, out: string[]): void {
  const entries = fs.readdirSync(root, { withFileTypes: true });
  for (const e of entries) {
    if (e.name === 'node_modules' || e.name === 'dist' || e.name === '.next') continue;
    const full = path.join(root, e.name);
    if (e.isDirectory()) {
      const pkgPath = path.join(full, 'package.json');
      if (fs.existsSync(pkgPath)) {
        out.push(full);
      }
      collectPackageJsonDirs(full, out);
    }
  }
}

function main(): void {
  const rootArg = process.argv[2];
  if (!rootArg) {
    console.error(chalk.red('Usage: node-version-scanner <path-to-monorepo-root>'));
    process.exit(1);
  }

  const root = path.resolve(rootArg);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    console.error(chalk.red(`Not a directory: ${root}`));
    process.exit(1);
  }

  const roots: string[] = [];
  const rootPkg = path.join(root, 'package.json');
  if (fs.existsSync(rootPkg)) {
    roots.push(root);
  }
  collectPackageJsonDirs(root, roots);

  const unique = [...new Set(roots)].sort();

  const table = new Table({
    head: [
      chalk.cyan('Service'),
      chalk.cyan('package.json engines.node'),
      chalk.cyan('.nvmrc'),
      chalk.cyan('.node-version'),
      chalk.cyan('Status'),
    ],
    wordWrap: true,
  });

  for (const dir of unique) {
    const pkgPath = path.join(dir, 'package.json');
    const engines = getEnginesNode(pkgPath);
    const nvmrc = readFileSafe(path.join(dir, '.nvmrc'));
    const nodeVersion = readFileSafe(path.join(dir, '.node-version'));
    const status = resolveStatus(engines, nvmrc, nodeVersion);

    const rel = path.relative(root, dir) || '.';
    const statusCell =
      status === 'CONFLICT'
        ? chalk.red(status)
        : status === 'No version specified'
          ? chalk.yellow(status)
          : chalk.green(status);

    table.push([
      rel,
      engines ?? chalk.gray('—'),
      nvmrc ?? chalk.gray('—'),
      nodeVersion ?? chalk.gray('—'),
      statusCell,
    ]);
  }

  console.log(chalk.bold('\nNode version scan — monorepo root:'), chalk.white(root), '\n');
  console.log(table.toString());
  console.log('');
}

main();
