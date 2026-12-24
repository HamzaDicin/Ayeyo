import './old-phones';
import '@fontsource/andika/latin-700.css';
import '@fontsource/grandstander/latin-800.css';
import Phaser from 'phaser';
import { app, IS_DEMO } from './app';
import { music, sleep } from './audio';
import { Family } from './family/family';
import { leaveApp, onShared, openFiles } from './native';
import { Store } from './save/store';
import { Clips } from './voice/clips';
import { DEFAULTS, Speaker } from './voice/speaker';
import { Boot } from './scenes/Boot';
import { Camp } from './scenes/Camp';
import { HungryNirig } from './scenes/HungryNirig';
import { Letter } from './scenes/Letter';
import { MilkAndFire } from './scenes/MilkAndFire';
import { Opening } from './scenes/Opening';
import { RainIsComing } from './scenes/RainIsComing';
import { StoryNight } from './scenes/StoryNight';
import { LostGoats } from './scenes/LostGoats';
import { MorningCalls } from './scenes/MorningCalls';
import { CountBuckets } from './scenes/CountBuckets';
import { CupsAndStones } from './scenes/CupsAndStones';
import { DeepWell } from './scenes/DeepWell';
import { GoodMorningMarket } from './scenes/GoodMorningMarket';
import { HerdArrives } from './scenes/HerdArrives';
import { HowMuch } from './scenes/HowMuch';
import { RipeOnes } from './scenes/RipeOnes';
import { TeaWithFriends } from './scenes/TeaWithFriends';
import { TwoThings } from './scenes/TwoThings';
import { WhoDrinksFirst } from './scenes/WhoDrinksFirst';
import { AroundTheFire } from './scenes/AroundTheFire';
import { BetweenBuoys } from './scenes/BetweenBuoys';
import { CaravanSetsOut } from './scenes/CaravanSetsOut';
import { DarkValley } from './scenes/DarkValley';
import { Finale } from './scenes/Finale';
import { HomeBeforeDark } from './scenes/HomeBeforeDark';
import { InTheFog } from './scenes/InTheFog';
import { ReadingTheSky } from './scenes/ReadingTheSky';
import { SetSail } from './scenes/SetSail';
import { StarPictures } from './scenes/StarPictures';
import { WindRainSun } from './scenes/WindRainSun';
import { computeView, H } from './view';

const measure = () => computeView(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
/** Camera cut-outs, in stage units. */
const insets = () => {
  const s = getComputedStyle(document.documentElement); const k = H / Math.max(1, window.innerHeight);
  const px = (v: string) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;width:${v}`; document.body.append(d); const w = d.offsetWidth; d.remove(); return w * k; };
  return { left: px(s.getPropertyValue('--sl') || '0px'), right: px(s.getPropertyValue('--sr') || '0px') };
};

async function start(): Promise<void> {
const files = await openFiles();
app.files = files; app.store = await Store.open(files);
// A problem with one folder must not keep the game from starting.
app.clips = await Clips.open(files, DEFAULTS).catch(async () => Clips.open({ ...files, read: (p) => files.read(p), write: (p, d) => files.write(p, d), remove: (p) => files.remove(p), list: async () => [] }, DEFAULTS));
app.speaker = new Speaker(app.clips, () => app.store.data.settings.voice);
music.enable(app.store.data.settings.music);

let view = measure();
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#1E2B63',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: Math.round(view.w * view.res), height: Math.round(H * view.res) },
  render: { antialias: true, powerPreference: 'high-performance' },
  // Sounds are played by src/audio.ts.
  audio: { noAudio: true },
  scene: [Boot, Opening, Camp, MorningCalls, LostGoats, MilkAndFire, HungryNirig, RainIsComing, new StoryNight('reerka_6'), Letter, ...(IS_DEMO ? [] : [DeepWell, CountBuckets, HerdArrives, CupsAndStones, WhoDrinksFirst, new StoryNight('ceelka_6'), GoodMorningMarket, TwoThings, RipeOnes, HowMuch, TeaWithFriends, new StoryNight('suuqa_6'), SetSail, BetweenBuoys, InTheFog, WindRainSun, HomeBeforeDark, new StoryNight('xeebta_6'), CaravanSetsOut, ReadingTheSky, StarPictures, DarkValley, AroundTheFire, new StoryNight('jidka_6'), Finale])],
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

// While parents are in the family area the game stands still. Paused scenes ignore taps; switching all input off would lose the lifted finger.
// Nothing is drawn behind it either: that would cost battery, and on slow phones the lists would stop moving.
let paused: Phaser.Scene[] = []; let drawing = false;
const family = new Family((open) => {
  if (open) { app.speaker.stop(); paused = game.scene.getScenes(true); paused.forEach((s) => s.scene.pause()); music.duck(true); drawing = game.loop.running; game.loop.sleep(); game.canvas.style.visibility = 'hidden'; }
  else { game.canvas.style.visibility = ''; if (drawing) game.loop.wake(); paused.forEach((s) => s.scene.resume()); music.duck(false); const camp = paused.find((s) => s.scene.key === 'reerka'); if (camp) camp.scene.start(app.store.child.intro ? 'reerka' : 'opening'); paused = []; }
});
app.openFamily = () => family.open();
game.events.once('booted', () => { void family.received(); onShared((error) => void family.received(error)); });

window.addEventListener('goback', () => {
  const now = game.scene.getScenes(true)[0]?.scene.key;
  if (family.isOpen) family.back(); else if (now === 'reerka') leaveApp(); else if (now && now !== 'boot') game.scene.getScene(now).scene.start('reerka'); // Nothing while a scene is loading.
});
document.addEventListener('visibilitychange', () => { sleep(document.hidden); if (document.hidden) { app.speaker.stop(); void app.store.save(); } });
(window as unknown as { __game: Phaser.Game }).__game = game;
(window as unknown as { __app: typeof app }).__app = app;
}
void start();
