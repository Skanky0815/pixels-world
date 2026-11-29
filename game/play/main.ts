import '../shared/i18n/settings';
import { loadingScreen } from './loading-screen';

const start =
  import.meta.env.DEV && new URLSearchParams(location.search).has('loading-preview')
    ? import('../dev/loading-preview')
    : startWorld();

async function startWorld() {
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('art') === 'overhaul') {
    const { installOverhaulRendering } = await import('../dev/overhaul-rendering');

    installOverhaulRendering();
  } else {
    const { installWorldRendering } = await import('./assets/world-rendering');

    installWorldRendering();
  }

  await import('./world');
}

void start.catch(() => loadingScreen.fail());
