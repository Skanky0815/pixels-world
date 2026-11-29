import { installWorldRendering } from '../play/assets/world-rendering';
import { installOverhaulLighting } from './overhaul-lighting';

export function installOverhaulRendering() {
  installWorldRendering(installOverhaulLighting);
}
