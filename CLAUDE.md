# Codka Ayeeyo: rules for working here

An Android game (Phaser 3, TypeScript, Vite, Capacitor) teaching spoken Somali to children aged 5 to 11 in the diaspora.

## The rule that comes first
Ayeeyo's voice is the map: the child progresses only by understanding what she says. Never show the meaning during a challenge. Never make a plain vocabulary quiz.

## Always
- Work one milestone at a time, then stop for the owner's approval: 1 design, 2 first playable (2 Reerka levels, learning engine, voice recording and WhatsApp import), 3 complete Reerka and demo, 4 Ceelka and Suuqa, 5 Xeebta, Jidka Xiddigaha and finale, 6 polish.
- Somali: the owner is the fluent speaker. New Somali gets `reviewed: false` and is not used in the game until approved. Never invent proverbs or riddles. Never use AI voices for Somali. Play whole recorded phrases, never joined words.
- Kind: no violence, fear, shaming or time pressure. A child never loses progress or gets stuck.
- Private: no accounts, ads, analytics or network. The app has no INTERNET permission. Ask for the microphone only when someone presses record.
- Existing recordings must survive updates, full storage and crashes.
- Never commit signing keys or family recordings. The repository is public.
- Follow docs/STYLE_GUIDE.md. Touch areas are at least 112 units (56 dp). Icons before text.
- Say plainly what was not tested on a real phone.

## Learning engine (milestone 2)
Strength 0 to 5 with spaced repetition. Learned means a correct first try on 3 different days. Weak phrases return in later levels. Difficulty comes from how similar the wrong choices are. After a mistake: slower repeat, then the nirig looks toward the answer, then the answer glows and the phrase returns later.

## Where things are
- `content/`: phrases and levels. After a change run `npm run docs` and `npm test`.
- `art/`: scripts that draw everything, written to `public/art`. Do not edit the pictures by hand.
- `src/rig/poses.ts`: animations. `src/scenes/Land.ts`: what all lands share.
- `src/scenes/Level.ts`: what all levels share (ask, help, praise, end). Each level is one small scene on top of it.
- `src/scenes/Counting.ts`: counting things out by hand; `AtWell.ts`, `AtMarket.ts`, `AtSea.ts` and `OnTheRoad.ts`: what the levels of the other lands share. `src/levels/sea.ts`: the rocks of Xeebta. `src/scenes/Finale.ts`: the end of the journey. `src/levels/counts.ts`: how many each phrase asks for.
- Riddles and proverbs: `toFill` in `content/phrases.json`, written only by the owner. An approved riddle is told at the end of Jidka 3.
- `src/play/lands.ts`: order of the lands and when each opens. Music: `art/music.mjs`, one loop per land.
- `src/learn/`: the learning engine. `src/levels/plan.ts`: which phrases a level asks.
- `src/voice/`: recordings (one WAV per phrase; the files are the list). `src/family/`: the parents' area. `src/save/`: saving.
- `src/play/`: camp prices, daily task, daily time, weekly idea, voice letters. `src/scenes/CampSet.ts`: camp scenery and weather.
- `content/menu.json`: Somali menu words (proposals). `content/home.json`: ideas for home.
- `android/.../FamilyPlugin.java`: files, sharing in and out.
- After `npm run build`: `npm run shots`, `npm run play`, `npm run world`, `npm run family`. Look at the pictures in `shots/`.
- Demo: `VITE_EDITION=demo npm run build`, then Gradle `assembleDemoRelease`. Full: `assembleFullRelease`. Studio: `VITE_STUDIO=1 npm run build`, then `assembleFullDebug`.
