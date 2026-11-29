import Phaser from 'phaser';

/** Pixel readback can be altered by browser privacy settings; test the operation directly. */
export function configureCanvasBlending(game: Phaser.Game) {
  if (!(game.renderer instanceof Phaser.Renderer.Canvas.CanvasRenderer)) return;
  const renderer = game.renderer;
  const context = renderer.gameContext;

  context.save();
  context.globalCompositeOperation = 'multiply';

  if (context.globalCompositeOperation === 'multiply')
    renderer.blendModes[Phaser.BlendModes.MULTIPLY] = 'multiply';
  context.restore();
}
