import '@fontsource/andika/latin-700.css';
import '@fontsource/grandstander/latin-800.css';
import Phaser from 'phaser';
import { Boot } from './scenes/Boot';
import { Jidka } from './scenes/Jidka';
import { Reerka } from './scenes/Reerka';
import { Xeebta } from './scenes/Xeebta';
import { computeView, H } from './view';

const measure = () => computeView(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
/** Camera cut-outs, in stage units. */
const insets = () => {
  const s = getComputedStyle(document.documentElement); const k = H / Math.max(1, window.innerHeight);
  const px = (v: string) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;width:${v}`; document.body.append(d); const w = d.offsetWidth; d.remove(); return w * k; };
  return { left: px(s.getPropertyValue('--sl') || '0px'), right: px(s.getPropertyValue('--sr') || '0px') };
};

let view = measure();
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#1E2B63',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: Math.round(view.w * view.res), height: Math.round(H * view.res) },
  render: { antialias: true, powerPreference: 'high-performance' },
  // Sounds are played by src/audio.ts.
  audio: { noAudio: true },
  scene: [Boot, Reerka, Xeebta, Jidka],
  callbacks: { preBoot: (g) => { g.registry.set('view', view); g.registry.set('insets', insets()); } },
});

window.addEventListener('resize', () => {
  const next = measure();
  if (next.w === view.w && next.res === view.res) return;
  view = next; game.registry.set('view', view); game.registry.set('insets', insets());
  game.scale.setGameSize(Math.round(view.w * view.res), Math.round(H * view.res));
  game.scale.getParentBounds(); game.scale.refresh();
  for (const s of game.scene.getScenes(true)) if (s.scene.key !== 'boot') s.scene.restart();
});
(window as unknown as { __game: Phaser.Game }).__game = game;
