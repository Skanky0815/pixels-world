import { t } from '../../shared/i18n/locale.ts';
import { dialogueFrame, dialogueTextStyle } from './dialogue-frame';
import type { DialoguePlacement } from '../content/dialogue-layout';
import { compactVisibility } from './compact-visibility';
import { DialoguePortrait, placeDialogueText } from './DialoguePortrait';
import {
  homecomingPortrait,
  type DialoguePortrait as PortraitId,
} from '../domain/dialogue-portrait';
import type Phaser from 'phaser';
import type { HomecomingSnapshot, SaraAnimation } from '../domain/homecoming';
import { SARA_ANIMATIONS } from '../content/sara-reactions';
import type { EndingPose } from '../domain/ending-presentation';
import type { EndingAnimation } from '../actors/sara-endings';
import { SARA_CLIPS, SARA_SPRITE } from '../actors/sara-animations';
import { homecomingPositions, type HomecomingSide } from '../content/homecoming-layout';
import { characterRendering, applyRenderedFrame } from '../assets/character-rendering';
import { floorActorY } from '../assets/floor-projection';
const REACTION_LABELS = { calm: t('aSuspiciousLook'), annoyed: t('anExasperatedSigh'), angry: '…' };

/** Scene-owned sprite and dialogue view; selection and timing stay in the domain. */
export class SaraReturnView {
  private readonly removeCompactListener: () => void;
  private readonly root: Phaser.GameObjects.Container;
  private readonly actor: Phaser.GameObjects.Sprite;
  private readonly door: readonly Phaser.GameObjects.Shape[];
  private caption = '';
  private readonly quote: Phaser.GameObjects.Text;
  private readonly hint: Phaser.GameObjects.Text;
  private readonly message: Phaser.GameObjects.Text;
  private readonly portrait: DialoguePortrait;
  private readonly dialogue: Phaser.GameObjects.Container;
  private readonly dialogueRoot: Phaser.GameObjects.Container;
  private readonly panelLeft: number;
  private readonly panelRight: number;
  private selectedPortrait: PortraitId | null = null;
  private key: SaraAnimation | EndingAnimation = SARA_ANIMATIONS.idle;
  // eslint-disable-next-line max-lines-per-function -- Der deklarative Aufbau hält Tür, Figur und Dialogpanel mit ihrer gemeinsamen Raumgeometrie zusammen.
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly layout: {
      readonly width: number;
      readonly floorY: number;
      readonly backgroundDoor?: boolean;
      readonly entrySide?: HomecomingSide;
      readonly dialogue: DialoguePlacement;
    },
  ) {
    this.root = scene.add.container(0, 0).setDepth(12).setVisible(false);
    const { left, width, right, panel } = dialogueFrame(scene, layout.width, layout.dialogue);

    this.panelLeft = left;
    this.panelRight = right;
    const door = layout.backgroundDoor
      ? []
      : fallbackDoor(scene, layout.width, layout.floorY, layout.entrySide);

    this.door = door;
    this.actor = this.buildActor();
    this.message = scene.add.text(left + 20, 140, '', {
      ...dialogueTextStyle(16),
      wordWrap: { width: width - 40 },
      lineSpacing: 6,
    });
    this.quote = scene.add.text(left + 20, 172, '', {
      ...dialogueTextStyle(16),
      fontStyle: 'italic',
      color: '#e4c182',
      wordWrap: { width: width - 40 },
    });
    this.hint = scene.add.text(right - 20, 330, '', dialogueTextStyle(14)).setOrigin(1, 1);
    this.portrait = new DialoguePortrait(scene, left + 60, 188);
    const dialogue = scene.add.container(0, 0, [
      panel,
      this.portrait.image,
      this.message,
      this.quote,
      this.hint,
    ]);

    this.removeCompactListener = compactVisibility(dialogue);
    this.dialogue = dialogue;
    this.root.add([...door, this.actor]);
    this.dialogueRoot = scene.add.container(0, 0, [dialogue]).setDepth(13.75).setVisible(false);
  }

  // eslint-disable-next-line max-lines-per-function -- Der aktive Grafikvertrag liefert Textur und sichtbare Größe am bisherigen Heimkehranker.
  private buildActor() {
    registerAnimations(this.scene);
    const startX = homecomingPositions(this.layout.width, this.layout.entrySide).saraStartX;
    const art = characterRendering()?.sara;
    const sprite = art ?? { ...SARA_SPRITE, texture: 'sara' };

    return this.scene.add
      .sprite(
        startX,
        art ? floorActorY(this.layout.floorY, this.layout.floorY) : this.layout.floorY,
        sprite.texture,
        0,
      )
      .setOrigin(sprite.origin.x, sprite.origin.y)
      .setScale(sprite.scale)
      .setFlipX(this.layout.entrySide === 'left')
      .play(SARA_ANIMATIONS.idle);
  }

  // eslint-disable-next-line max-lines-per-function -- Figur, Dialogposition und Text werden atomar aus derselben Heimkehrphase präsentiert.
  render(snapshot: HomecomingSnapshot, canContinue = false) {
    const positions = homecomingPositions(this.layout.width, this.layout.entrySide);

    this.root.setVisible(snapshot.stage !== 'waiting');
    this.dialogueRoot.setVisible(snapshot.stage !== 'waiting');
    this.actor.setVisible(true);
    this.dialogue.setY(0);
    this.dialogue.setAlpha(snapshot.stage === 'complete' ? 0 : 1);

    if (snapshot.switchProgress === null) this.play(snapshot.animationKey);
    else this.renderSwitch(snapshot.switchProgress);
    this.actor.x =
      positions.saraStartX + snapshot.entryProgress * (positions.saraEndX - positions.saraStartX);
    this.renderText(snapshot, canContinue);
    this.renderPortrait(snapshot);
  }

  // eslint-disable-next-line max-lines-per-function -- Armclip und fester Sohlenanker wechseln gemeinsam am gespiegelten Türanker.
  private renderSwitch(progress: number) {
    const frame = characterRendering()?.sara.switch?.(progress);

    if (!frame) return this.play(SARA_ANIMATIONS.idle);
    this.key = SARA_ANIMATIONS.idle;
    applyRenderedFrame(
      this.actor,
      frame,
      this.actor.x,
      floorActorY(this.layout.floorY, this.layout.floorY),
      this.layout.entrySide === 'left',
    );
  }

  // eslint-disable-next-line max-lines-per-function -- Textur, Fußanker und Handabstand werden gemeinsam aus der Abschlusszeit präsentiert.
  renderEnding(pose: EndingPose, pixelVisualX?: number) {
    const positions = homecomingPositions(this.layout.width, this.layout.entrySide);
    const art = characterRendering()?.sara;

    if (art) {
      this.key = pose.key;
      this.actor.setVisible(true);
      applyRenderedFrame(
        this.actor,
        art.ending(pose),
        this.endingTarget(pose, pixelVisualX),
        floorActorY(this.layout.floorY, this.layout.floorY),
        this.layout.entrySide === 'left',
      );
      this.root.setVisible(true);

      return;
    }

    const target =
      pose.kind === 'sulk'
        ? positions.saraEndX
        : positions.pixelSeatX +
          (pose.pixelX + pose.gap) * (this.layout.entrySide === 'left' ? -1 : 1);

    this.actor.anims.stop();
    this.key = pose.key;
    this.actor
      .setTexture('sara-ending', pose.frame)
      .setOrigin(0.5, 90 / 96)
      .setScale(2);
    this.actor.x = positions.saraEndX + (target - positions.saraEndX) * pose.approach;
    this.root.setVisible(true);
    this.actor.setVisible(true);
  }

  private endingTarget(pose: EndingPose, pixelVisualX?: number) {
    const gap = characterRendering()?.sara.contactGap(pose) ?? pose.gap;
    const positions = homecomingPositions(this.layout.width, this.layout.entrySide);
    const direction = this.layout.entrySide === 'left' ? -1 : 1;
    const contact = pixelVisualX ?? positions.pixelSeatX + pose.pixelX * direction;
    const target = pose.kind === 'sulk' ? positions.saraEndX : contact + gap * direction;

    return positions.saraEndX + (target - positions.saraEndX) * pose.approach;
  }

  private renderPortrait(snapshot: HomecomingSnapshot) {
    this.layoutPortrait(homecomingPortrait(snapshot));
  }

  private layoutPortrait(id: PortraitId | null) {
    this.selectedPortrait = id;
    const textX = this.panelLeft + (this.portrait.render(this.selectedPortrait) ? 120 : 20);

    placeDialogueText(this.message, textX, this.panelRight - textX - 20);
    placeDialogueText(this.quote, textX, this.panelRight - textX - 20);
  }

  private renderText(snapshot: HomecomingSnapshot, canContinue: boolean) {
    this.presentCaption(
      messageFor(snapshot, canContinue),
      snapshot.stage === 'dialogue' || !!snapshot.selection?.peaceful,
    );
  }

  private presentCaption(caption: string, dialogue: boolean) {
    this.caption = caption;
    const lines = this.caption.split('\n');

    this.message.setText(dialogue ? lines[0] : this.caption);
    this.quote.setText(dialogue ? t('caption', { v0: lines[1] }) : '');
    this.hint.setText(dialogue ? lines[2] : '');
  }

  renderWelcome(line: string) {
    this.root.setVisible(true);
    this.dialogueRoot.setVisible(true);
    this.actor.setVisible(false);
    this.dialogue.setY(140);
    this.presentCaption(t('saraLabel', { v0: line, v1: '' }), true);
    this.layoutPortrait('sara-friendly');
  }

  private play(key: SaraAnimation) {
    if (key === this.key) return;
    this.key = key;
    const geometry = animationGeometry(key);

    this.actor
      .setOrigin(geometry.origin.x, geometry.origin.y)
      .setScale(geometry.scale)
      .setTexture(geometry.texture)
      .play(key);
  }

  setPaused(paused: boolean) {
    if (paused) this.actor.anims.pause();
    else this.actor.anims.resume();
  }

  portraitId() {
    return this.selectedPortrait;
  }

  // eslint-disable-next-line max-lines-per-function -- Der flache nur lesbare Darstellungsvertrag enthält Anker, Textur und den tatsächlichen Animationsframe.
  snapshot() {
    return {
      visible: this.root.visible,
      fallbackDoorVisible:
        this.root.visible && this.door.some((part) => part.visible && part.alpha > 0),
      animationKey: this.key,
      x: this.actor.x,
      flipX: this.actor.flipX,
      soleY: this.actor.y,
      texture: this.actor.texture.key,
      frame: Number(this.actor.frame.name),
      displayHeight: this.actor.displayHeight,
      originY: this.actor.originY,
      dialogueText: this.caption,
      canvasTextVisible: this.root.visible && this.dialogue.visible && this.dialogue.alpha > 0,
      dialogueBounds: Object.freeze({ left: this.panelLeft, right: this.panelRight }),
      portrait: this.portrait.snapshot(),
    };
  }

  destroy() {
    this.removeCompactListener();
    this.root.destroy(true);
    this.dialogueRoot.destroy(true);
  }
}

// eslint-disable-next-line max-lines-per-function -- Die fünf Clips werden mit ihren zusammengehörigen Frames, Geschwindigkeiten und Wiederholungen registriert.
function registerAnimations(scene: Phaser.Scene) {
  const art = characterRendering()?.sara;

  for (const [key, clip] of Object.entries(art?.clips ?? SARA_CLIPS)) {
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: clip.frames.map((frame: number) => ({
        key: ('texture' in clip && clip.texture) || art?.texture || 'sara',
        frame,
      })),
      frameRate: clip.frameRate,
      repeat: clip.repeat,
    });
  }
}

function messageFor(snapshot: HomecomingSnapshot, canContinue: boolean) {
  if (snapshot.stage === 'waiting') return '';

  if (snapshot.selection?.peaceful) return dialogueMessage(snapshot, canContinue);

  if (snapshot.stage === 'entering') return t('saraTheDoorOpens');

  if (snapshot.stage === 'complete') return t('makeAmendsPixelTurnsOnThe');

  if (snapshot.stage === 'dialogue') return dialogueMessage(snapshot, canContinue);

  return t('sara', { v0: snapshot.selection ? REACTION_LABELS[snapshot.selection.anger] : '' });
}

function dialogueMessage(snapshot: HomecomingSnapshot, canContinue: boolean) {
  const cue = canContinue ? t('spaceContinue') : t('pixelIsComingOverToSara');

  return t('saraLabel', { v0: snapshot.selection?.dialogue ?? '', v1: cue });
}

// eslint-disable-next-line max-lines-per-function -- Tür und Griff werden gemeinsam zur gewählten Eintrittsseite gespiegelt.
function fallbackDoor(
  scene: Phaser.Scene,
  width: number,
  floorY: number,
  side: HomecomingSide = 'right',
) {
  const center = side === 'left' ? 36 : width - 36;
  const knob = center + (side === 'left' ? 21 : -21);

  return [
    scene.add.rectangle(center, floorY - 72, 64, 144, 0x705547),
    scene.add.circle(knob, floorY - 64, 4, 0xe4c182),
  ];
}

function animationGeometry(key: SaraAnimation) {
  const art = characterRendering()?.sara;

  if (!art) return { texture: 'sara', origin: SARA_SPRITE.origin, scale: SARA_SPRITE.scale };
  const clip = art.clips[key];

  return {
    texture: clip.texture ?? art.texture,
    origin: clip.origin ?? art.origin,
    scale: clip.scale ?? art.scale,
  };
}
