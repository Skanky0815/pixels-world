import '../play/ui/dialogue-box.css';
import { DESKTOP_FOLLOW_ZOOM } from '../play/camera-mode';
import { mountDialogueFrame } from '../play/ui/dialogue-frame';
import { DIALOGUE_PORTRAITS } from '../play/assets/dialogue-portraits';
import { SARA_ROOM_DIALOGUE } from '../play/content/sara-reactions';
import { t } from '../shared/i18n/locale';

export function pilotGameCamera(pixelX: number, floorY: number) {
  const zoom = DESKTOP_FOLLOW_ZOOM;
  const width = 960 / zoom;
  const height = 540 / zoom;

  return {
    zoom,
    x: Math.max(0, Math.min(960 - width, pixelX - width / 2)),
    y: Math.max(0, Math.min(540 - height, floorY - 26 - height / 2)),
  };
}

// eslint-disable-next-line max-lines-per-function -- Die Grafikprobe nutzt denselben Dialograhmen, dieselben Portraits und dieselben Wohnzimmertexte wie das Spiel.
export function createPilotDialogue(host: HTMLElement, abort: AbortController) {
  const panel = document.createElement('section');
  const portrait = document.createElement('img');
  const speaker = document.createElement('p');
  const quote = document.createElement('p');
  const next = document.createElement('button');
  const lines = SARA_ROOM_DIALOGUE['living-room'].calm;
  let index = 0;

  panel.className = 'mobile-dialogue room-camera-dialogue';
  mountDialogueFrame(panel, { side: 'left' });
  panel.setAttribute('aria-label', t('gameDialogue'));
  panel.hidden = true;
  portrait.src = DIALOGUE_PORTRAITS['sara-neutral'];
  portrait.alt = '';
  portrait.className = 'room-camera-portrait';
  speaker.className = 'mobile-message';
  speaker.textContent = 'SARA';
  quote.className = 'mobile-quote';
  quote.textContent = lines[0];
  next.type = 'button';
  next.className = 'mobile-hint';
  next.textContent = t('spaceContinue');
  next.addEventListener(
    'click',
    () => {
      index = (index + 1) % lines.length;
      quote.textContent = lines[index];
    },
    { signal: abort.signal },
  );
  panel.append(portrait, speaker, quote, next);
  host.append(panel);
  const resize = new ResizeObserver(() =>
    host.style.setProperty(
      '--pilot-camera-pixel-half',
      `${(32 * DESKTOP_FOLLOW_ZOOM * host.clientWidth) / 960}px`,
    ),
  );

  resize.observe(host);
  abort.signal.addEventListener('abort', () => resize.disconnect(), { once: true });

  return panel;
}
