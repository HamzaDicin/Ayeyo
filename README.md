# Codka Ayeeyo

"Grandma's Voice": an Android game that teaches spoken Somali to children aged 5 to 11. Ayeeyo's voice is the map, and families can use their own grandmother's recordings.

**Now: milestone 2, first playable.** The first two levels of Reerka, the learning engine, voice recording and WhatsApp import.

| Read | What it is |
|---|---|
| [Style guide](docs/STYLE_GUIDE.md) | Look, colour, movement and sound |
| [Phrases to review](docs/PHRASES.md) | All 80 phrases, 5 stories, and spaces to fill |
| [Levels](docs/LEVELS.md) | The 30 levels |
| [Signing key](docs/SIGNING.md) | How to make the permanent key |

## Get the APK
**Actions** → latest green run → **Artifacts** at the bottom. You must be signed in to GitHub. Unzip the download, then open the `.apk` on the phone.

Two apps:
- **codka-ayeeyo**: the game.
- **codka-studio**: only for recording the default voice. It installs next to the game.

## The default voice
Until it is recorded, the game hums and shows the words.
1. Open **Codka Studio**, press the microphone button, and record each phrase in a quiet room.
2. Press **Export** and send the zip to your computer.
3. `npm run voice -- default-voice.zip` (needs ffmpeg), then `npm test`, and commit `public/voice` and `content/default-voice.json`.

These recordings become public with the project. Family recordings stay on the phone and must never be added here; the script leaves them out.

## Work on it
```
npm ci
npm run dev      # play in a browser
npm test         # content, characters, screen sizes
npm run build                    # needed before the next three
npm run shots    # look at every scene, pictures in shots/
npm run play     # play every level like a child, with and without mistakes
npm run family   # recording, voice notes, bad files, full storage, backup
npm run art      # redraw all pictures from art/*.mjs
npm run docs     # rebuild the review tables
```
