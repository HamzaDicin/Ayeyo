// Writes the review tables from the content files. Run with: npm run docs
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(`../content/${f}`, import.meta.url)));
const { phrases, stories, toFill, starters } = read('phrases.json'); const { levels } = read('levels.json');
const LAND = { reerka: 'Reerka (the camp)', ceelka: 'Ceelka (the well)', suuqa: 'Suuqa (the market)', xeebta: 'Xeebta (the coast)', jidka_xiddigaha: 'Jidka Xiddigaha (the road of stars)' };
/** Points where I am least sure, or where families differ. */
const ASK = {
  istaag: 'Used for both "stop" and "stand up". Is one meaning clearer for a child?',
  aad_u_fiican: 'The game says this as praise, so it is never a question.',
  derinta_buluug: 'You did not approve this one. How would you say "spread the blue mat"? Until then it is left out of the game.',
  hal_wadaan: 'The game counts "kow", but uses "hal" before a thing. Right for you?',
  xarigga_jiid: '"xarig" or "xadhig"?',
  afar_riyood: 'Please check the plural.', lix_laxood: 'Please check the plural.', sagaal_haamood: 'Please check the plural.',
  siddeed_koob: 'Is "koob" right, or another word for cup?',
  geela_hore: 'Does this sound natural said aloud?', ugu_dambayn_idaha: '"ido" here, but "lax" elsewhere. Is that natural?',
  muuska_jaalle: 'Is "jaallaha ah" natural? You wrote the colour as "jaalle".', sonkorta_iloobin: '"iloobin" or "ilaawin"?',
  waa_meeqa: '"meeqa" or "imisa"?', iska_warran: 'Would a child say this to an older seller?',
  dhakhso_kaalay: '"dhakhso" or "dhaqso"?', roob_daaya: 'Spelling of "da\'aya".', shiraaca_kor: 'Is this what a sailor would say?',
  xiddigta_dhalaalka: 'Long for a child. Is there a shorter way?', aamus_dhegayso: 'Warm enough, or too strict?', ha_baqin: 'Is this how a grandmother would say it?',
};
const cell = (s) => String(s).replace(/\|/g, '\\|');
let md = `# Phrases to review

Made from \`content/phrases.json\` by \`npm run docs\`. Please correct the content file or just send corrections in chat, for example \`rida_lis: ...\`.

- ✅ Approved by you. The French is mine, so please check it.
- ✏️ Proposed by me. **None is used in the game until you approve it.**
- ★ One of the 12 starter phrases.

`;
for (const [land, title] of Object.entries(LAND)) {
  md += `## ${title}\n\n| | Somali | English | French | Level of difficulty | Question for you | id |\n|---|---|---|---|---|---|---|\n`;
  for (const p of phrases.filter((x) => x.land === land)) md += `| ${p.reviewed ? '✅' : '✏️'}${starters.includes(p.id) ? '★' : ''} | **${cell(p.somali)}** | ${cell(p.english)} | ${cell(p.french)} | ${p.difficulty} | ${ASK[p.id] ?? ''} | \`${p.id}\` |\n`;
  md += '\n';
}
md += '# Story challenges to review ✏️\n\nEach sentence is one recording and one picture.\n\n';
for (const s of stories) md += `## ${LAND[s.land]}: ${s.title}\n\n| | Somali | English | French |\n|---|---|---|---|\n${s.sentences.map((x, i) => `| ${i + 1} | **${cell(x.somali)}** | ${cell(x.english)} | ${cell(x.french)} |`).join('\n')}\n\n`;
md += `# Spaces for you to fill\n\nI did not invent any of these. Send me the Somali, and the answer for each riddle.\n\n| Space | Where | What is needed | Your text |\n|---|---|---|---|\n${toFill.map((t) => `| \`${t.id}\` | ${LAND[t.land]} | ${t.note} | ${t.somali || '…'} |`).join('\n')}\n`;
md += `\n# Somali menus for parents to review\n\nThe parents' area is in English and French now. These words are my proposals, and none is shown until you approve it. The longer explanations come after these.\n\n| | English | Somali | id |\n|---|---|---|---|\n${read('menu.json').words.map((w) => `| ${w.reviewed ? '✅' : '✏️'} | ${cell(w.english)} | **${cell(w.somali)}** | \`${w.id}\` |`).join('\n')}\n`;
writeFileSync(new URL('../docs/PHRASES.md', import.meta.url), md);

const name = (id) => { const p = phrases.find((x) => x.id === id); return p ? p.somali : '(the story)'; };
let lv = `# The 30 levels

Made from \`content/levels.json\` by \`npm run docs\`.

How the list is built:

- Every land teaches its 16 phrases over levels 1 to 5, 2 to 4 at a time. Level 6 is the story.
- Every level also brings back older phrases in a new scene. The learning engine can swap these for the child's own weak phrases.
- All 12 starter phrases are heard in Reerka, so a family that records only those 12 hears its own Ayeeyo from the first level, demo included.
- Each level earns 3 beads and each story 5, so 100 in all. Each land has 6 hidden friends to find.
- There is no timer in any level.

`;
for (const [land, title] of Object.entries(LAND)) {
  lv += `## ${title}\n\n| | Level | What the child does | New phrases | Phrases that return | Hidden |\n|---|---|---|---|---|---|\n`;
  for (const l of levels.filter((x) => x.land === land)) lv += `| ${l.number} | **${l.name}**<br>${l.game} | ${l.play} | ${l.teaches.map(name).join('<br>')} | ${l.returns.map(name).join('<br>')} | ${l.hidden} |\n`;
  lv += '\n';
}
writeFileSync(new URL('../docs/LEVELS.md', import.meta.url), lv);
console.log('docs/PHRASES.md and docs/LEVELS.md written, beads:', levels.reduce((s, l) => s + l.beads, 0));
