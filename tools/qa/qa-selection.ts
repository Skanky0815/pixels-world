import { browserJobs, type QaScope } from './qa-profiles.ts';

const documentation = /^(?:docs\/|.*\.md$)|^(?:LICENSE|LICENSE\..*|\.gitignore)$/;
const sourceArt = /(?:^|\/)reference-[^/]+\/|-(?:source|preview)[^/]*\.png$|^assets\/banner\./;

export function classifyPath(path: string): QaScope {
  if (path.startsWith('tests/')) return 'all';

  if (documentation.test(path) || (path.startsWith('assets/') && sourceArt.test(path)))
    return 'none';

  return 'all';
}

export interface SelectionInput {
  event: string;
  fullRound?: boolean;
  requested?: string;
  paths?: string[];
}

/** Incomplete diff detection cannot silently reduce the retained coverage. */
export function selectQa({ event, fullRound, requested = 'all', paths }: SelectionInput) {
  if (fullRound || event === 'workflow_call') return plan('all', true);

  if (event === 'workflow_dispatch') return manualPlan(requested);
  const quality = requiresQuality(paths);

  return plan(event === 'push' || !quality ? 'none' : 'all', quality);
}

function plan(scope: QaScope, quality: boolean) {
  const jobs = browserJobs(scope);

  return {
    scope,
    quality,
    jobs,
    reports: jobs.map((job) => `qa-test-reports-browser-${job.report}/playwright.xml`),
  };
}

function manualPlan(requested: string) {
  if (!['all', 'testroom', 'round'].includes(requested))
    throw new Error(`Ungültiger manueller QA-Umfang: ${requested}`);

  return plan(requested as QaScope, true);
}

function requiresQuality(paths?: string[]) {
  return !paths?.length || paths.some((path) => classifyPath(path) !== 'none');
}
