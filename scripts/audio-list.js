// Liste tous les textes que l'app fait écouter, avec la voix à utiliser.
// Sortie JSON : [{ id, voice, text }] — utilisé par scripts/gen_audio.py.
global.window = global;
require("../js/data.js");
require("../js/phrases.js");
const SAY = require("../js/say.js");

const FUSHA = "ar-SA-HamedNeural";   // leçons du livre (arabe standard)
const YEMEN = "ar-YE-SalehNeural";   // phrases du quotidien (voix yéménite)
const out = new Map();
const add = (t, voice, text) => {
  if (!t) return;
  const id = SAY.audioId(t);
  if (!out.has(id)) out.set(id, { id, voice, text: (text || SAY.audioKey(t)).replace(/[\/\-—]/g, " ") });
};

for (const l of window.LESSONS) {
  for (const n of l.nouns) {
    add(n.ar, FUSHA); n.pl.forEach((p) => add(p, FUSHA));
    for (const x of [n.syn, n.ant]) if (x) { add(x.ar, FUSHA); add(x.pl, FUSHA); }
  }
  for (const v of l.verbs) ["past", "mud", "amr", "masdar", "fail", "maful"].forEach((f) => add(v[f], FUSHA));
  for (const e of l.expressions) { add(e.ar, FUSHA); add(e.example, FUSHA); }
}
for (const p of window.PHRASES) {
  add(p.ar, YEMEN, SAY.sayText(p.ar));
  for (const e of p.ex) { const t = e.ar.replace(/[\[\]]/g, ""); add(t, YEMEN, SAY.sayText(t)); }
}
process.stdout.write(JSON.stringify([...out.values()], null, 1));
