#!/usr/bin/env node
// Fails on a high or critical advisory in production dependencies. Low and
// moderate ones are printed, not failed on. `yarn audit` alone cannot gate
// this: Yarn 1 exits non-zero for any severity (`--level` only filters what it
// prints), so this reads its JSON instead.
// Usage: node scripts/audit.mjs   (run by scripts/ci-local.sh and CI)
import { execFileSync } from 'node:child_process';

// Advisories with no fix that do not reach a request path. Each needs a reason
// and is removed as soon as a patched version exists.
const IGNORED = {};
const BLOCKING = new Set(['high', 'critical']);

let output;
try {
  output = execFileSync('yarn', ['audit', '--groups', 'dependencies', '--json'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'], // yarn's resolution warnings are noise here
  });
} catch (error) {
  output = error.stdout; // non-zero whenever anything is found
  if (typeof output !== 'string') throw error;
}

const seen = new Map();
for (const line of output.split('\n')) {
  if (!line.trim()) continue;
  const entry = JSON.parse(line);
  if (entry.type !== 'auditAdvisory') continue;
  const { github_advisory_id: id, severity, module_name: name, title } = entry.data.advisory;
  seen.set(id, { severity, name, title });
}

const blocking = [];
for (const [id, a] of seen) {
  const ignored = IGNORED[id];
  console.log(`${a.severity.padEnd(8)} ${a.name}: ${a.title} (${id})${ignored ? ` — ignored: ${ignored}` : ''}`);
  if (BLOCKING.has(a.severity) && !ignored) blocking.push(id);
}
for (const id of Object.keys(IGNORED)) {
  if (!seen.has(id)) console.log(`note: ${id} is no longer reported; remove it from IGNORED`);
}
if (blocking.length) {
  console.error(`\n${blocking.length} high or critical advisory(ies) to fix: ${blocking.join(', ')}`);
  process.exit(1);
}
console.log(`\n${seen.size} advisories, none blocking.`);
