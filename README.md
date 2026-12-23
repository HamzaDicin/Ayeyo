# Codka Ayeeyo

"Grandma's Voice": an Android game that teaches spoken Somali to children aged 5 to 11. Ayeeyo's voice is the map, and families can use their own grandmother's recordings.

**Now: milestone 1, design.** Three sample scenes, no levels yet.

| Read | What it is |
|---|---|
| [Style guide](docs/STYLE_GUIDE.md) | Look, colour, movement and sound |
| [Phrases to review](docs/PHRASES.md) | All 80 phrases, 5 stories, and spaces to fill |
| [Levels](docs/LEVELS.md) | The 30 levels |
| [Signing key](docs/SIGNING.md) | How to make the permanent key |

## Get the APK
**Actions** → latest green run → **Artifacts** at the bottom. You must be signed in to GitHub. Unzip the download, then open the `.apk` on the phone.

## Work on it
```
npm ci
npm run dev      # play in a browser
npm test         # content, characters, screen sizes
npm run build && npm run shots   # play every scene and take pictures
npm run art      # redraw all pictures from art/*.mjs
npm run docs     # rebuild the review tables
```
