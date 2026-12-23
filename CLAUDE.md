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
- `npm run build && npm run shots`: plays each scene. Look at the pictures in `shots/`.
