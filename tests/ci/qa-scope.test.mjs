import { URL, fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, renameSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { env, execPath } from 'node:process';
import { log } from 'node:console';
import { parse } from 'yaml';
import { classifyPath, selectQa } from '../../tools/qa/qa-selection.ts';
import { browserJobs } from '../../tools/qa/qa-profiles.ts';
import { changedPaths, selectionFromEnvironment } from '../../tools/qa/select-qa.mjs';

const workflow = parse(
  readFileSync(new URL('../../.github/workflows/qa.yml', import.meta.url), 'utf8'),
);
assert.deepEqual(workflow.on.push, { branches: ['main'] });
assert.deepEqual(workflow.on.workflow_dispatch.inputs.scope.options, ['all', 'testroom', 'round']);
assert.equal(workflow.jobs.e2e.if, '${{ always() }}');
assert.deepEqual(workflow.jobs.e2e.needs, ['select', 'quality', 'e2e-shard']);
assert.equal(workflow.jobs.select.steps[0].with['fetch-depth'], 2);
for (const path of [
  'game/play/main.ts',
  'game/dev/game-debug.ts',
  'game/landingpage/index.html',
  'package.json',
  'tests/e2e/testroom/controls.spec.ts',
  'tests/unit/input-state.test.ts',
])
  assert.equal(classifyPath(path), 'all');
for (const path of ['README.md', 'docs/qa.md', 'assets/pixel/reference-v4/pixel.png'])
  assert.equal(classifyPath(path), 'none');
for (const event of ['pull_request', 'workflow_dispatch', 'workflow_call', 'workflow_run']) {
  const plan = selectQa({ event, paths: ['game/play/main.ts'] });
  assert.equal(plan.scope, 'all');
  assert.deepEqual(
    plan.jobs.map((job) => job.scope),
    ['testroom', 'testroom', 'testroom', 'round'],
  );
  assert.equal(plan.jobs.filter((job) => job.area === 'round').length, 1);
}
for (const requested of ['all', 'testroom', 'round']) {
  assert.equal(selectQa({ event: 'workflow_dispatch', requested }).scope, requested);
  assert.equal(selectQa({ event: 'workflow_call', requested, fullRound: true }).scope, 'all');
}
assert.throws(() => selectQa({ event: 'workflow_dispatch', requested: 'smoke' }));
assert.equal(selectionFromEnvironment({ QA_EVENT: 'pull_request' }).scope, 'all');
assert.deepEqual(selectQa({ event: 'pull_request', paths: ['README.md'] }).jobs, []);
assert.equal(selectQa({ event: 'pull_request', paths: ['README.md'] }).quality, false);
assert.equal(selectQa({ event: 'push', paths: ['game/play/main.ts'] }).scope, 'none');
assert.equal(selectQa({ event: 'push', paths: ['game/play/main.ts'] }).quality, true);
assert.equal(selectQa({ event: 'pull_request', paths: [] }).scope, 'all');
assert.deepEqual(browserJobs('none'), []);
const scripts = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
).scripts;
assert.match(scripts['check:pr'], /E2E_SCOPE=all npm run test:e2e/);
assert.match(scripts['test:e2e:full'], /E2E_SCOPE=all E2E_FULL_ROUND=1/);
assert.equal(scripts['test:e2e:landing'], undefined);
const gate = workflow.jobs.e2e.steps.find(
  (step) => step.name === 'Qualität und geplanter Browserumfang müssen erfolgreich sein',
).run;
for (const scope of ['none', 'testroom', 'round', 'all', 'invalid'])
  for (const required of ['true', 'false'])
    for (const selection of ['success', 'failure', 'skipped'])
      for (const quality of ['success', 'failure', 'cancelled', 'skipped'])
        for (const browser of ['success', 'failure', 'cancelled', 'skipped']) {
          const result = spawnSync('bash', ['-e', '-c', gate], {
            env: {
              ...env,
              E2E_SCOPE: scope,
              QUALITY_REQUIRED: required,
              SELECTION_RESULT: selection,
              QUALITY_RESULT: quality,
              SHARD_RESULT: browser,
            },
          });
          const expected =
            scope !== 'invalid' &&
            selection === 'success' &&
            (required === 'true'
              ? quality === 'success'
              : quality === 'skipped' && scope === 'none') &&
            browser === (scope === 'none' ? 'skipped' : 'success');
          assert.equal(
            result.status === 0,
            expected,
            `${scope}/${required}/${selection}/${quality}/${browser}`,
          );
        }

// Real trees, not a fake Git API: over 3000 paths plus a cross-area rename and deletion.
const root = mkdtempSync(join(tmpdir(), 'pixels-qa-diff-'));
const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' }).toString().trim();
try {
  git('init', '-q');
  git('config', 'user.name', 'QA selection fixture');
  git('config', 'user.email', 'qa-selection@example.invalid');
  mkdirSync(join(root, 'game/play'), { recursive: true });
  writeFileSync(join(root, 'game/play/old.ts'), 'old');
  writeFileSync(join(root, 'game/play/deleted.ts'), 'deleted');
  git('add', '.');
  git('commit', '-qm', 'base');
  const base = git('rev-parse', 'HEAD');
  mkdirSync(join(root, 'game/landingpage'), { recursive: true });
  renameSync(join(root, 'game/play/old.ts'), join(root, 'game/landingpage/moved.ts'));
  rmSync(join(root, 'game/play/deleted.ts'));
  for (let i = 0; i < 3005; i++)
    writeFileSync(join(root, `game/landingpage/file-${i}.ts`), 'content');
  git('add', '.');
  git('commit', '-qm', 'changed');
  const paths = changedPaths(base, git('rev-parse', 'HEAD'), root);
  assert.equal(paths.length, 3008);
  assert.ok(paths.includes('game/play/old.ts'));
  assert.ok(paths.includes('game/play/deleted.ts'));
  assert.ok(paths.includes('game/landingpage/moved.ts'));
  assert.equal(selectQa({ event: 'pull_request', paths }).scope, 'all');
  assert.throws(() => changedPaths('--invalid', base, root));

  const head = git('rev-parse', 'HEAD');
  git('clone', '--quiet', '--depth=1', pathToFileURL(root).href, 'shallow');
  assert.equal(changedPaths(base, head, join(root, 'shallow')).length, 3008);
  const output = join(root, 'selection-output');
  const runSelection = (context) => {
    writeFileSync(output, '');
    execFileSync(
      execPath,
      [
        '--experimental-strip-types',
        fileURLToPath(new URL('../../tools/qa/select-qa.mjs', import.meta.url)),
      ],
      {
        cwd: root,
        env: {
          ...env,
          QA_EVENT: 'pull_request',
          QA_BASE_SHA: base,
          QA_HEAD_SHA: head,
          QA_FULL_ROUND: 'false',
          GITHUB_OUTPUT: output,
          GITHUB_STEP_SUMMARY: '',
          ...context,
        },
        stdio: 'pipe',
      },
    );
    return Object.fromEntries(
      readFileSync(output, 'utf8')
        .trim()
        .split('\n')
        .map((line) => line.split('=')),
    );
  };
  const selected = runSelection({});
  assert.equal(selected.scope, 'all');
  assert.equal(selected.quality, 'true');
  assert.deepEqual(
    JSON.parse(selected.jobs).map((job) => job.area),
    ['testroom', 'testroom', 'testroom', 'round'],
  );
  writeFileSync(join(root, 'README.md'), 'Documentation only');
  git('add', 'README.md');
  git('commit', '-qm', 'docs only');
  const docs = runSelection({ QA_BASE_SHA: head, QA_HEAD_SHA: git('rev-parse', 'HEAD') });
  assert.equal(docs.scope, 'none');
  assert.equal(docs.quality, 'false');
  assert.deepEqual(JSON.parse(docs.jobs), []);
  assert.deepEqual(JSON.parse(docs.reports), []);
  const released = runSelection({
    QA_EVENT: 'workflow_run',
    QA_FULL_ROUND: 'true',
    QA_REQUESTED_SCOPE: 'round',
  });
  assert.equal(released.scope, 'all');
  assert.equal(JSON.parse(released.jobs).length, 4);
  assert.ok(
    JSON.parse(released.jobs).every(
      (job) => ['testroom', 'round'].includes(job.area) && job.scope === job.area,
    ),
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
log(
  'QA-Auswahl: Bereiche, vollständiger Git-Diff, Release-Vollprüfung, Testregistrierung und tatsächliche Sammelgates geprüft.',
);
