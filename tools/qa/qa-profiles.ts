export type QaScope = 'none' | 'testroom' | 'round' | 'all';

const profiles = {
  all: /(?:^|[\\/])(?:testroom[\\/].*|integration[\\/]round)\.spec\.ts$/,
  testroom: /(?:^|[\\/])testroom[\\/].*\.spec\.ts$/,
  round: /(?:^|[\\/])integration[\\/]round\.spec\.ts$/,
};

export function browserProfile(scope = 'all') {
  if (!Object.hasOwn(profiles, scope)) throw new Error(`Unbekanntes Browserprofil: ${scope}`);

  return { testMatch: profiles[scope as keyof typeof profiles] };
}

export interface BrowserJob {
  area: string;
  label: string;
  scope: string;
  shard: number;
  total: number;
  report: string;
}

const testroomJobs: BrowserJob[] = Array.from({ length: 3 }, (_, index) => ({
  area: 'testroom',
  label: 'Testzimmer',
  scope: 'testroom',
  shard: index + 1,
  total: 3,
  report: `testroom-${index + 1}`,
}));
const roundJob: BrowserJob = {
  area: 'round',
  label: 'Spieldurchlauf',
  scope: 'round',
  shard: 1,
  total: 1,
  report: 'round-1',
};

export function browserJobs(scope: QaScope): BrowserJob[] {
  return [...testroomJobs, roundJob].filter((job) => scope === 'all' || job.scope === scope);
}
