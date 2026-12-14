#!/usr/bin/env node
// Fails when a colour literal (hex, rgb(), hsl()) appears outside the colour
// config, packages/ui/src/colors.config.ts. Every other file must reach colours
// through CSS variables, Mantine colour names, Tailwind classes or `colors`.
// Usage: node scripts/check-colors.mjs   (run by scripts/ci-local.sh)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const SCAN = ['apps/tauto-app/src', 'apps/tauto-app/.storybook', 'packages/ui/src', 'packages/ui/tailwind-preset.cjs'];
const ALLOW = new Set(['packages/ui/src/colors.config.ts']);
const EXT = /\.(tsx?|jsx?|cjs|mjs|css)$/;
const SKIP = /(^|\/)(node_modules|generated)(\/|$)|\.(test|spec)\.[jt]sx?$/;

// Brand hex read in app code would ignore the user's accent: use brandVar().
const BRAND_HEX = /\b(?:colors|scales)\.brand\[/;

const LITERAL = [
  /(?<![\w&/-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i,
  /\b(?:rgba?|hsla?)\(\s*[\d.]/i,
];

function* files(path) {
  if (statSync(path).isFile()) return yield path;
  for (const name of readdirSync(path)) {
    const child = join(path, name);
    if (!SKIP.test(child)) yield* files(child);
  }
}

const offenders = [];
for (const dir of SCAN) {
  for (const file of files(join(root, dir))) {
    const rel = relative(root, file);
    if (!EXT.test(file) || ALLOW.has(rel)) continue;
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      const brandHex = !rel.startsWith('packages/ui/') && BRAND_HEX.test(line);
      if (brandHex || LITERAL.some((re) => re.test(line))) offenders.push(`${rel}:${i + 1}: ${line.trim()}`);
    });
  }
}

if (offenders.length) {
  console.error(`Colour literals outside packages/ui/src/colors.config.ts, or brand hex in app code (use brandVar) (${offenders.length}):\n${offenders.join('\n')}`);
  process.exit(1);
}
console.log('check-colors: every colour comes from colors.config.ts');
