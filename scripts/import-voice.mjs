// Adds the zip exported by Codka Studio to the game as the default voice. Usage: npm run voice -- default-voice.zip   (needs ffmpeg)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unzipSync } from 'fflate';

const root = new URL('..', import.meta.url).pathname; const zip = process.argv[2];
if (!zip) { console.error('Which file? npm run voice -- default-voice.zip'); process.exit(1); }
const known = new Set(JSON.parse(readFileSync(join(root, 'content/phrases.json'), 'utf8')).phrases.map((p) => p.id));
const list = join(root, 'content/default-voice.json'); const have = new Set(JSON.parse(readFileSync(list, 'utf8')));
const out = join(root, 'public/voice'); mkdirSync(out, { recursive: true }); const tmp = mkdtempSync(join(tmpdir(), 'voice-')); let added = 0;
for (const [name, data] of Object.entries(unzipSync(readFileSync(zip)))) {
  // Only the studio voice: family recordings must never end up in the public project.
  const id = /^voices\/studio\/([a-z0-9_]+)\.wav$/.exec(name)?.[1];
  if (!id || !known.has(id)) { if (name !== 'codka-ayeeyo.json') console.warn(`Left out: ${name}`); continue; }
  const wav = join(tmp, `${id}.wav`); writeFileSync(wav, data);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-map_metadata', '-1', '-ac', '1', '-c:a', 'libvorbis', '-q:a', '4', join(out, `${id}.ogg`)]);
  have.add(id); added++;
}
rmSync(tmp, { recursive: true }); if (!added) { console.error('No default recordings in this file.'); process.exit(1); }
writeFileSync(list, JSON.stringify([...have].sort(), null, 1) + '\n'); console.log(`${added} recordings added, ${have.size} in the default voice. Now run: npm test`);
