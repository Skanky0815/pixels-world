import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { env, execPath } from 'node:process';
import { URL, fileURLToPath } from 'node:url';
import { log } from 'node:console';
import { browserJobs, browserProfile } from '../../tools/qa/qa-profiles.ts';

const root = new URL('../../', import.meta.url);
function specs(dir, prefix = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const name = `${prefix}${entry.name}`;
    return entry.isDirectory()
      ? specs(new URL(`${entry.name}/`, dir), `${name}/`)
      : entry.name.endsWith('.spec.ts')
        ? [name]
        : [];
  });
}
const files = specs(new URL('../e2e/', import.meta.url));
assert.ok(files.length > 0);
assert.ok(
  files.every((file) => /^(testroom|integration)\//.test(file)),
  'Every spec has an explicit area, also in nested directories.',
);
assert.throws(() => browserProfile('smoke'));
const cache = new Map();
function collect(scope, origin = 'both', shard) {
  const key = `${scope}/${origin}/${shard ?? ''}`;
  if (cache.has(key)) return cache.get(key);
  const args = [
    fileURLToPath(new URL('node_modules/playwright/cli.js', root)),
    'test',
    '--list',
    '--reporter=json',
  ];
  if (shard) args.push(`--shard=${shard}`);
  const output = execFileSync(execPath, args, {
    cwd: fileURLToPath(root),
    env: { ...env, E2E_SCOPE: scope },
    maxBuffer: 8 * 1024 * 1024,
  });
  const report = JSON.parse(output.toString());
  const ids = new Set();
  const visit = (suite) => {
    for (const spec of suite.specs ?? []) {
      assert.ok(!ids.has(spec.id), `Duplicate case ${spec.title}`);
      ids.add(spec.id);
    }
    for (const child of suite.suites ?? []) visit(child);
  };
  for (const suite of report.suites) visit(suite);
  assert.ok(ids.size, `Profile ${key} selects tests`);
  cache.set(key, ids);
  return ids;
}
const union = (...sets) => new Set(sets.flatMap((set) => [...set]));
const equal = (a, b, label) => assert.deepEqual([...a].sort(), [...b].sort(), label);
const all = collect('all');
const round = collect('round');
assert.equal(round.size, 1, 'Exactly one game playthrough remains');
equal(all, union(collect('testroom'), round), 'All is exactly test room plus one round');
for (const scope of ['testroom', 'round', 'all']) {
  const jobs = browserJobs(scope);
  const groups = jobs.map((job) => collect(job.scope, '', `${job.shard}/${job.total}`));
  const selected = union(...groups);
  assert.equal(
    groups.reduce((n, group) => n + group.size, 0),
    selected.size,
    'No duplicate cases across CI jobs',
  );
  equal(selected, collect(scope), 'CI and local select the same retained tests');
  assert.equal(new Set(jobs.map((job) => job.report)).size, jobs.length);
}
log(
  `E2E-Vertrag: ${collect('testroom').size} Testzimmerfälle und genau ein Spieldurchlauf; lokale/CI-Auswahl vollständig und ohne Dopplung.`,
);
