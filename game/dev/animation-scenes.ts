import { characterRendering } from '../play/assets/character-rendering';
import { SARA_ENDINGS, type EndingKind } from '../play/actors/sara-endings';
import { CHARM_ACTIONS, CharmMotion, type CharmAction } from '../play/domain/charm-motion';
import { BALL_PLAY_DURATION, ballPlayPose } from '../play/domain/ball-play';
import { saraEndingFrame, saraContactGap } from '../play/assets/sara-production';
import { ANGER_LEVELS } from '../play/domain/chaos';
import { PreviewPlayback, previewControls } from './preview-playback';
import { previewCanvas, previewFloor, previewSelect } from './animation-card';
import type { AnimationArt, AnimationFigure } from './animation-library';

// eslint-disable-next-line max-lines-per-function -- Annäherung, Aktion und Rückweg werden aus derselben Choreografie abgetastet.
function charmPose(action: CharmAction, time: number, reduced: boolean) {
  const motion = new CharmMotion();

  motion.trigger(action, reduced);
  motion.advance(Math.min(time, 5000));

  if (time > 5000) {
    motion.release(reduced);
    motion.advance(time - 5000);
  }

  return { pose: motion.pose(reduced), playback: motion.snapshot() };
}

// eslint-disable-next-line max-lines-per-function -- Gemeinsame Figuren werden direkt aus den Produktionsposen mit ihren tatsächlichen Kontaktabständen gezeichnet.
export function createAnimationScenes(host: Element, sara: AnimationFigure, art: AnimationArt) {
  const card = document.createElement('article');
  const abort = new AbortController();
  const clock = new PreviewPlayback();
  const selection = previewSelect('Gemeinsamer Ablauf', [
    ...Object.entries(CHARM_ACTIONS).map(
      ([key, action]) => [`charm:${key}`, action.label] as const,
    ),
    ...Object.entries(SARA_ENDINGS).map(([key, clip]) => [`ending:${key}`, clip.label] as const),
    ['ball', 'Ballspiel bis Sara kommt'],
  ]);
  const reducedLabel = document.createElement('label');
  const reduced = document.createElement('input');
  const anger = previewSelect(
    'Saras Sauerstufe',
    ANGER_LEVELS.map((level) => [level.id, `Sara: ${level.label}`]),
  );

  reduced.type = 'checkbox';
  reduced.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
  reducedLabel.className = 'ending-reduced';
  reducedLabel.append(reduced, 'Ruhige Posen');
  card.append(selection, anger, reducedLabel);
  const { canvas, context } = previewCanvas(card);
  const info = document.createElement('output');

  canvas.setAttribute('aria-label', 'Pixel und Sara mit gemeinsamen Fuß- und Kontaktankern');
  card.append(info);
  const profile = characterRendering();

  if (!profile) throw new Error('Aktuelle Figurendarstellung fehlt');
  const idle = sara.clips.idle.sample(0);
  // eslint-disable-next-line max-lines-per-function -- Die ausgewählte Choreografie zeichnet Pixel, Sara und gegebenenfalls den Ball gemeinsam.
  const draw = () => {
    previewFloor(context);
    const time = clock.elapsedMs(12);
    const [kind, action] = selection.value.split(':');

    anger.disabled = kind !== 'charm';

    if (kind === 'ball') {
      const elapsed = time % (BALL_PLAY_DURATION + 1400);
      const pose = ballPlayPose(elapsed, reduced.checked);
      const frame = profile.goal(pose.frame, 'ball', Math.min(elapsed, BALL_PLAY_DURATION));

      art(context, frame, 290 + pose.step, 340, 1, pose.faceLeft);
      context.fillStyle = '#427fd1';
      context.beginPath();
      context.arc(266 + pose.ball, 333, 7, 0, Math.PI * 2);
      context.fill();

      if (elapsed >= BALL_PLAY_DURATION) art(context, idle, 440, 340);

      info.value = `${Math.min(elapsed, BALL_PLAY_DURATION).toFixed(0)} / ${BALL_PLAY_DURATION} ms · ${elapsed < BALL_PLAY_DURATION ? pose.phase : 'Sara kommt'}`;
    } else if (kind === 'charm') {
      const { pose, playback } = charmPose(action as CharmAction, time % 7000, reduced.checked);
      const frame = profile.pose(pose, playback);
      const drawPixel = () =>
        art(context, frame, 300 + pose.x, 340 + pose.y, 1, pose.faceLeft, pose.stretch);

      if (pose.behindSara) drawPixel();

      const reaction = sara.clips[`sara-react-${anger.value}`];

      art(context, reaction.sample(reaction.frames[reaction.frames.length - 1]), 364, 340);

      if (!pose.behindSara) drawPixel();

      info.value = `${CHARM_ACTIONS[action as CharmAction].label} · ${playback.phase} · Frame ${frame.frame}`;
    } else drawEnding(action as EndingKind, time);
  };
  // eslint-disable-next-line max-lines-per-function -- Abschlussframe und echter Handabstand bleiben neben Pixels Kontaktpose sichtbar.
  const drawEnding = (kind: EndingKind, time: number) => {
    const clip = SARA_ENDINGS[kind];
    const index = reduced.checked
      ? clip.frames.length - 1
      : Math.min(clip.frames.length - 1, Math.floor(((time % 4500) * clip.frameRate) / 1000));
    const pose = {
      kind,
      key: clip.key,
      frame: clip.frames[index],
      gap: clip.gap,
      pixelX: 0,
      approach: 1,
    };
    const pixel = charmPose(kind === 'belly' ? 'roll' : 'purr', 2000, reduced.checked);

    art(context, profile.pose(pixel.pose, pixel.playback), 300, 340);
    art(context, saraEndingFrame(pose), 300 + saraContactGap(pose), 340);
    info.value = `${clip.label} · Frame ${pose.frame} · Handabstand ${saraContactGap(pose)} px`;
    canvas.dataset.frame = String(pose.frame);
  };

  selection.addEventListener(
    'change',
    () => {
      clock.reset();
      draw();
    },
    { signal: abort.signal },
  );
  reduced.addEventListener('change', draw, { signal: abort.signal });
  anger.addEventListener('change', draw, { signal: abort.signal });
  host.append(card);
  draw();

  return previewControls(card, 'Gemeinsamer Ablauf', clock, draw, abort);
}
