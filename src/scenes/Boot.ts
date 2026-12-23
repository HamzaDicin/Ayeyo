import Phaser from 'phaser';
import { app, IS_STUDIO } from '../app';
import { font } from '../style/tokens';

export class Boot extends Phaser.Scene {
  constructor() { super('boot'); }
  preload(): void {
    this.load.atlas('actors', 'art/actors.webp', 'art/actors.json');
    this.load.atlas('common', 'art/common.webp', 'art/common.json');
    this.load.json('rigs', 'art/rigs.json');
  }
  create(): void {
    const wanted = new URLSearchParams(location.search).get('scene');
    const start = wanted && this.scene.manager.keys[wanted] ? wanted : app.store.child.intro || IS_STUDIO ? 'reerka' : 'opening';
    const go = () => { this.scene.start(start, {}); };
    // Wait for the bundled fonts, but never let a font stop the game.
    const fonts = document.fonts ? Promise.all([document.fonts.load(`800 40px ${font.title}`), document.fonts.load(`700 40px ${font.body}`)]) : Promise.resolve();
    void Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(go, go);
  }
}
