(() => {
  "use strict";

  // ---------- Utils ----------
  const $ = (s, el = document) => el.querySelector(s);
  const app = $("#app");
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const uniq = (a) => [...new Set(a)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const AR = (s) => `<span class="ar">${esc(s)}</span>`;
  const exPlain = (s) => s.replace(/[\[\]]/g, "");
  const exHtml = (s) => `<span class="ar">${esc(s).replace(/\[(.*?)\]/g, "<mark>$1</mark>")}</span>`;
  const exCloze = (s) => s.replace(/\[(.*?)\]/, " ـــــــ ");
  const exPart = (s) => (s.match(/\[(.*?)\]/) || [, s])[1];
  const strip = (s) => s.replace(/[ً-ْٰـ]/g, "").replace(/[أإآ]/g, "ا").trim();
  const todayStr = (d = new Date()) => d.toISOString().slice(0, 10);

  // ---------- State ----------
  const KEY = "tabyeed-v1";
  const defaults = {
    xp: 0, lessons: [1, 2], sound: true, mastery: {}, daily: {}, days: [], badges: [],
    stats: { games: 0, verbsOk: 0, bestChrono: 0, bestCombo: 0 }
  };
  let S;
  try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch { S = { ...defaults }; }
  S.stats = Object.assign({}, defaults.stats, S.stats);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  // ---------- Levels ----------
  const need = (l) => 100 + 60 * (l - 1);
  function levelInfo(xp) {
    let l = 1, rest = xp;
    while (rest >= need(l)) { rest -= need(l); l++; }
    return { level: l, cur: rest, need: need(l) };
  }
  const TITLES = [[1, "Mubtadi' 🌱"], [3, "Ṭālib 📘"], [5, "Mujtahid 🔥"], [8, "Ustādh 🎓"], [12, "Ḥāfiẓ 👑"]];
  const titleFor = (l) => TITLES.filter(([n]) => l >= n).pop()[1];

  // ---------- Streak ----------
  function streak() {
    const set = new Set(S.days);
    let n = 0; const d = new Date();
    if (!set.has(todayStr(d))) d.setDate(d.getDate() - 1);
    while (set.has(todayStr(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const DAILY_GOAL = 100;
  const todayXP = () => S.daily[todayStr()] || 0;

  function addXP(n) {
    const before = levelInfo(S.xp).level;
    S.xp += n;
    S.daily[todayStr()] = todayXP() + n;
    if (!S.days.includes(todayStr())) S.days.push(todayStr());
    const after = levelInfo(S.xp).level;
    save(); refreshTop();
    if (after > before) { sfx.level(); toast(`🎉 Niveau ${after} ! Tu es maintenant ${titleFor(after)}`); confetti(); }
  }

  function refreshTop() {
    $("#st-streak").textContent = streak();
    $("#st-xp").textContent = S.xp;
    $("#st-level").textContent = levelInfo(S.xp).level;
    $("#btn-sound").textContent = S.sound ? "🔊" : "🔇";
  }

  // ---------- Sound ----------
  let ctx;
  function tone(freq, dur = .12, type = "sine", when = 0, vol = .18) {
    if (!S.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      const t = ctx.currentTime + when;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  const sfx = {
    good: () => { tone(660, .1, "triangle"); tone(990, .16, "triangle", .08); },
    bad: () => { tone(180, .22, "sawtooth", 0, .08); tone(140, .25, "sawtooth", .1, .08); },
    combo: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .1, "square", i * .05, .06)),
    level: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .16, "triangle", i * .09)),
    tap: () => tone(440, .05, "sine", 0, .08),
    end: () => [392, 523, 659, 784].forEach((f, i) => tone(f, .18, "triangle", i * .12))
  };

  // ---------- TTS ----------
  // Adapte l'écriture dialectale pour la synthèse vocale (l'affichage ne change pas) :
  // « با » détaché du verbe, voyelle ajoutée sur une première lettre sans voyelle, ه final → ة.
  function sayText(t) {
    return t.replace(/[\[\]…]/g, "")
      .replace(/بَاتْأَخَّر/g, "بَا أَتْأَخَّر")
      .replace(/بَاجِي/g, "بَا أَجِي")
      .replace(/تْأَخَّرْت/g, "تَأَخَّرْت")
      .replace(/(^|[\s،؟])شْ/g, "$1شُ")
      .replace(/(^|[\s،؟])([\u0621-\u064A])\u0652/g, "$1$2\u0650")
      .replace(/(\S+?)([\u064E\u0651]+)\u0647(?=$|[\s،؟!.])/g, (m, w, v) => (/^(ال|لِ)?ل/.test(w.replace(/[\u064B-\u0652]/g, "")) && /لل$/.test(w.replace(/[\u064B-\u0652]/g, "")) ? m : w + v + "\u0629")) // sauf « الله »
      .replace(/[\/\-—]/g, " ")
      // Soukoun explicite sur une consonne finale sans voyelle (ex. بَغَيْت → بَغَيْتْ) : la voix la prononce nettement.
      .replace(/([بتثجحخدذرزسشصضطظعغفقكلمنه])(?=$|[\s،؟!.])/g, "$1\u0652");
  }
  window.__sayText = sayText;
  function speak(text) {
    if (!("speechSynthesis" in window)) return toast("La synthèse vocale n'est pas dispo sur ce navigateur");
    const voices = speechSynthesis.getVoices();
    const v = voices.find((x) => /^ar/i.test(x.lang));
    if (!v && voices.length) toast("Pas de voix arabe installée sur cet appareil 🤷");
    // Point final + espace : laisse à la voix le temps de finir le dernier son (sinon certains moteurs le coupent).
    const u = new SpeechSynthesisUtterance(sayText(text).trim().replace(/[؟?!.،]*$/, (p) => (p || "") + " . "));
    u.lang = v ? v.lang : "ar-SA"; if (v) u.voice = v; u.rate = .8;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    // Sur beaucoup de téléphones, la fin de l'audio est coupée quand la voix s'arrête.
    // On enchaîne une 2e phrase muette : la coupure tombe sur elle, et la dernière lettre reste audible.
    const pad = new SpeechSynthesisUtterance("، ، ، .");
    pad.lang = u.lang; if (v) pad.voice = v; pad.volume = 0; pad.rate = 1;
    speechSynthesis.speak(pad);
  }
  if ("speechSynthesis" in window) speechSynthesis.getVoices();

  // ---------- Toast & confetti ----------
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }
  let confettiStop = false;
  function confetti() {
    confettiStop = false;
    const c = $("#confetti"), x = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const colors = ["#5B3DF5", "#C6F432", "#FF6B5B", "#FFB020", "#12B76A", "#7C62FF"];
    const ps = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight / 3,
      vx: (Math.random() - .5) * 16, vy: Math.random() * -16 - 4, s: Math.random() * 8 + 4,
      r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: pick(colors)
    }));
    let f = 0;
    (function loop() {
      x.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => {
        p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore();
      });
      if (++f < 150 && !confettiStop) requestAnimationFrame(loop); else x.clearRect(0, 0, c.width, c.height);
    })();
  }
  function floatXP(n, el) {
    const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    const d = document.createElement("div");
    d.className = "xp-float"; d.textContent = `+${n} XP`;
    d.style.left = r.left + r.width / 2 - 30 + "px"; d.style.top = r.top - 10 + "px";
    document.body.appendChild(d); setTimeout(() => d.remove(), 1000);
  }

  // ---------- Data helpers ----------
  const lessonsSel = () => LESSONS.filter((l) => S.lessons.includes(l.id));
  const allNouns = (ls = lessonsSel()) => ls.flatMap((l) => l.nouns.map((n) => ({ ...n, lesson: l.id })));
  const allVerbs = (ls = lessonsSel()) => ls.flatMap((l) => l.verbs.map((v) => ({ ...v, lesson: l.id })));
  const allExpr = (ls = lessonsSel()) => ls.flatMap((l) => l.expressions.map((e) => ({ ...e, lesson: l.id })));
  // Global pools (for distractors, always all lessons so we have enough choices)
  const G = { nouns: allNouns(LESSONS), verbs: allVerbs(LESSONS), expr: allExpr(LESSONS) };

  // Plural pool: nouns + synonyms/antonyms with plural
  function pluralItems(ls) {
    const out = [];
    allNouns(ls).forEach((n) => {
      if (n.pl.length) out.push({ ar: n.ar, pl: n.pl, fr: n.fr, lesson: n.lesson });
      if (n.syn && n.syn.pl) out.push({ ar: n.syn.ar, pl: [n.syn.pl], fr: `synonyme de « ${n.fr} »`, lesson: n.lesson });
      if (n.ant && n.ant.pl) out.push({ ar: n.ant.ar, pl: [n.ant.pl], fr: `contraire de « ${n.fr} »`, lesson: n.lesson });
    });
    // dedupe by singular
    const seen = new Set();
    return out.filter((o) => (seen.has(o.ar) ? false : seen.add(o.ar)));
  }
  const G_PL = pluralItems(LESSONS);
  const pluralOwners = {};
  G_PL.forEach((o) => o.pl.forEach((p) => (pluralOwners[p] = (pluralOwners[p] || 0) + 1)));

  function distractors(correct, pool, n = 3, exclude = []) {
    const bad = new Set([correct, ...exclude].map(strip));
    const cands = shuffle(uniq(pool)).filter((x) => x && !bad.has(strip(x)));
    const out = [];
    for (const c of cands) { if (out.length >= n) break; if (!out.some((o) => strip(o) === strip(c))) out.push(c); }
    return out;
  }
  function makeOpts(correct, pool, exclude, isAr) {
    return { options: shuffle([correct, ...distractors(correct, pool, 3, exclude)]), answer: correct, optAr: isAr };
  }

  // ---------- Question generators ----------
  const GEN = {
    meaning(ls) {
      const qs = [];
      allNouns(ls).forEach((n) => {
        qs.push({ key: `m:${n.ar}`, kind: "Vocabulaire", lesson: n.lesson,
          prompt: "Que signifie ce mot ?", big: n.ar, speak: n.ar,
          ...makeOpts(n.fr, G.nouns.map((x) => x.fr), [], false),
          explain: `${AR(n.ar)} = <b>${esc(n.fr)}</b> <i>(${esc(n.en)})</i>` });
        qs.push({ key: `m:${n.ar}`, kind: "Vocabulaire", lesson: n.lesson,
          prompt: "Comment dit-on en arabe…", bigFr: n.fr,
          ...makeOpts(n.ar, G.nouns.map((x) => x.ar), [], true),
          explain: `<b>${esc(n.fr)}</b> = ${AR(n.ar)}` });
      });
      allVerbs(ls).forEach((v) => {
        qs.push({ key: `mv:${v.past}`, kind: "Verbe", lesson: v.lesson,
          prompt: "Que signifie ce verbe ?", big: v.past, speak: v.past,
          ...makeOpts(v.fr, G.verbs.map((x) => x.fr), [], false),
          explain: `${AR(v.past)} = <b>${esc(v.fr)}</b> <i>(${esc(v.en)})</i>` });
        qs.push({ key: `mv:${v.past}`, kind: "Verbe", lesson: v.lesson,
          prompt: "Quel verbe veut dire…", bigFr: v.fr,
          ...makeOpts(v.past, G.verbs.map((x) => x.past), [], true),
          explain: `<b>${esc(v.fr)}</b> = ${AR(v.past)}` });
      });
      return qs;
    },
    plural(ls) {
      const qs = [];
      pluralItems(ls).forEach((o) => {
        const allPl = o.pl;
        const correct = pick(allPl);
        const plPool = G_PL.flatMap((x) => x.pl);
        const both = allPl.length > 1 ? ` (aussi ${allPl.filter((p) => p !== correct).map(AR).join(", ")})` : "";
        qs.push({ key: `p:${o.ar}`, kind: "Pluriel · الجَمْعُ", lesson: o.lesson,
          prompt: "Quel est le pluriel de…", big: o.ar, sub: o.fr, speak: o.ar,
          ...makeOpts(correct, plPool, allPl, true),
          explain: `Pluriel de ${AR(o.ar)} : ${AR(correct)}${both}` });
        allPl.forEach((p) => {
          if (pluralOwners[p] > 1) return; // ambiguous
          qs.push({ key: `p:${o.ar}`, kind: "Singulier · المُفْرَدُ", lesson: o.lesson,
            prompt: "Quel est le singulier de…", big: p, speak: p,
            ...makeOpts(o.ar, G_PL.map((x) => x.ar), [], true),
            explain: `${AR(p)} est le pluriel de ${AR(o.ar)} (${esc(o.fr)})` });
        });
      });
      return qs;
    },
    synant(ls) {
      const qs = [];
      const pool = [...G.nouns.map((n) => n.ar), ...G.nouns.filter((n) => n.syn).map((n) => n.syn.ar), ...G.nouns.filter((n) => n.ant).map((n) => n.ant.ar)];
      allNouns(ls).forEach((n) => {
        if (n.syn) {
          qs.push({ key: `s:${n.ar}`, kind: "Synonyme · المُرَادِفُ", lesson: n.lesson,
            prompt: "Trouve le synonyme de…", big: n.ar, sub: n.fr, speak: n.ar,
            ...makeOpts(n.syn.ar, pool, n.ant ? [n.ant.ar] : [], true),
            explain: `${AR(n.ar)} ≈ ${AR(n.syn.ar)}${n.syn.pl ? ` — pluriel : ${AR(n.syn.pl)}` : ""}` });
        }
        if (n.ant) {
          qs.push({ key: `a:${n.ar}`, kind: "Contraire · المُضَادُّ", lesson: n.lesson,
            prompt: "Trouve le contraire de…", big: n.ar, sub: n.fr, speak: n.ar,
            ...makeOpts(n.ant.ar, pool, n.syn ? [n.syn.ar] : [], true),
            explain: `${AR(n.ar)} ≠ ${AR(n.ant.ar)}${n.ant.pl ? ` — pluriel : ${AR(n.ant.pl)}` : ""}` });
        }
      });
      return qs;
    },
    verbs(ls) {
      const qs = [];
      const harfPool = uniq(G.verbs.map((v) => v.harf));
      allVerbs(ls).forEach((v) => {
        Object.entries(VERB_FORMS).forEach(([f, meta]) => {
          if (f === "harf" && v.harf === "—") return;
          const pool = f === "harf" ? harfPool : G.verbs.map((x) => x[f]);
          qs.push({ key: `v:${v.past}:${f}`, kind: `Conjugaison · ${meta.label}`, lesson: v.lesson, verb: true,
            prompt: f === "harf" ? `Quelle préposition / quel complément accompagne…` : `Quel est <b>${meta.fr}</b> ${AR(meta.label)} de…`,
            big: v.past, sub: v.fr, speak: v.past,
            ...makeOpts(v[f], pool, f === "harf" ? harfPool.filter((h) => h !== v.harf && (h.includes(v.harf) || v.harf.includes(h))) : [], true),
            explain: `${AR(v.past)} → ${AR(meta.label)} : ${AR(v[f])}<br><small>${AR(`${v.past} ${v.harf !== "—" ? v.harf : ""} · ${v.mud} · ${v.amr} · ${v.masdar} · ${v.fail} · ${v.maful}`)}</small>` });
        });
        // reverse: which verb has this masdar
        qs.push({ key: `v:${v.past}:rev`, kind: "Conjugaison · المَاضِي", lesson: v.lesson, verb: true,
          prompt: "À quel verbe (passé) appartient ce مُضَارِع ?", big: v.mud, speak: v.mud,
          ...makeOpts(v.past, G.verbs.map((x) => x.past), [], true),
          explain: `${AR(v.mud)} est le مضارع de ${AR(v.past)} (${esc(v.fr)})` });
      });
      return qs;
    },
    expr(ls) {
      const qs = [];
      const SITU = {
        "السَّلَامُ عَلَيْكُمْ": "Tu entres et tu salues les gens. Tu dis…",
        "وَعَلَيْكُمُ السَّلَامُ": "Quelqu'un te dit « as-salāmu ʿalaykum ». Tu réponds…",
        "الحَمْدُ لِلَّهِ": "On te demande « كَيْفَ الحَالُ ؟ ». Tu réponds…",
        "أَهْلًا وَسَهْلًا": "Un invité arrive chez toi. Tu l'accueilles avec…",
        "مَعَ السَّلَامَةِ": "Tu quittes tes amis. Tu dis…",
        "مَا شَاءَ اللَّهُ": "Tu vois une belle photo de famille. Tu t'exclames…",
        "صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ": "Après avoir mentionné le Prophète, on dit…",
        "اللَّهُ أَكْبَرُ": "Ce qu'on entend au début de l'أَذَان…",
        "هَيَّا بِنَا": "Tu veux proposer d'aller ensemble à la mosquée…"
      };
      allExpr(ls).forEach((e) => {
        const ex = e.example ? `<br>Exemple : ${AR(e.example)}` : "";
        qs.push({ key: `e:${e.ar}`, kind: "Expression · التَّعْبِيرُ", lesson: e.lesson,
          prompt: "Que veut dire cette expression ?", big: e.ar, speak: e.ar,
          ...makeOpts(e.fr, G.expr.map((x) => x.fr), [], false),
          explain: `${AR(e.ar)} = <b>${esc(e.fr)}</b>${ex}` });
        qs.push({ key: `e:${e.ar}`, kind: "Expression · التَّعْبِيرُ", lesson: e.lesson,
          prompt: "Comment dit-on…", bigFr: e.fr,
          ...makeOpts(e.ar, G.expr.map((x) => x.ar), [], true),
          explain: `<b>${esc(e.fr)}</b> = ${AR(e.ar)}${ex}` });
        if (SITU[e.ar]) {
          qs.push({ key: `e:${e.ar}`, kind: "Mise en situation 🎭", lesson: e.lesson,
            prompt: "Que dis-tu ?", bigFr: SITU[e.ar], situ: true,
            ...makeOpts(e.ar, G.expr.map((x) => x.ar), [], true),
            explain: `${AR(e.ar)} — ${esc(e.fr)}${ex}` });
        }
      });
      return qs;
    }
  };
  GEN.mix = (ls) => [...GEN.meaning(ls), ...GEN.plural(ls), ...GEN.synant(ls), ...GEN.verbs(ls), ...GEN.expr(ls)];

  // ----- Phrases du quotidien (hadrami) -----
  const PH = window.PHRASES || [];
  const phAr = (p) => p.ar.replace("…", "");
  const allEx = PH.flatMap((p) => p.ex.map((e) => ({ ...e, pid: p.id })));
  const phExplain = (p) => `${AR(p.ar)} <i>(${esc(p.tr)})</i> = <b>${esc(p.en)}</b> · ${esc(p.fr)}`;
  GEN.phrases = () => {
    const qs = [];
    PH.forEach((p) => {
      const others = PH.filter((o) => o.id !== p.id);
      qs.push({ key: `ph:${p.id}`, kind: "Phrase · حضرمي", ph: true,
        prompt: "Que veut dire cette phrase ?", big: p.ar, speak: p.ar,
        ...makeOpts(p.en, others.map((o) => o.en), [], false), explain: phExplain(p) });
      qs.push({ key: `ph:${p.id}`, kind: "Phrase · حضرمي", ph: true,
        prompt: "Comment le dire en hadrami ?", bigFr: p.en, sub: p.fr,
        ...makeOpts(p.ar, others.map((o) => o.ar), [], true), explain: phExplain(p) });
      p.ex.forEach((e) => {
        const otherEx = allEx.filter((x) => x.pid !== p.id);
        qs.push({ key: `ph:${p.id}`, kind: "Exemple · مِثَال", ph: true,
          prompt: "Que veut dire cet exemple ?", big: exPlain(e.ar), speak: exPlain(e.ar),
          ...makeOpts(e.en, otherEx.map((x) => x.en), [], false),
          explain: `${exHtml(e.ar)}<br><b>${esc(e.en)}</b> · ${esc(e.fr)}` });
      });
    });
    return qs;
  };
  GEN.cloze = () => {
    const qs = [];
    PH.forEach((p) => {
      const own = p.ex.map((e) => exPart(e.ar)).concat(phAr(p));
      const pool = PH.filter((o) => o.id !== p.id).map(phAr);
      p.ex.forEach((e) => {
        qs.push({ key: `ph:${p.id}`, kind: "Texte à trous ✍️", ph: true,
          prompt: "Complète la phrase", big: exCloze(e.ar), sub: e.en,
          ...makeOpts(exPart(e.ar), pool, own, true),
          explain: `${exHtml(e.ar)}<br><b>${esc(e.en)}</b> · ${esc(e.fr)}` });
      });
    });
    return qs;
  };
  GEN.listen = () => {
    const qs = [];
    PH.forEach((p) => {
      qs.push({ key: `ph:${p.id}`, kind: "Écoute 🎧", ph: true, listen: true, label: p.ar,
        prompt: "Écoute et choisis ce que tu entends", speak: p.ar,
        ...makeOpts(p.ar, PH.filter((o) => o.id !== p.id).map((o) => o.ar), [], true), explain: phExplain(p) });
      p.ex.forEach((e) => {
        const t = exPlain(e.ar);
        qs.push({ key: `ph:${p.id}`, kind: "Écoute 🎧", ph: true, listen: true, label: t,
          prompt: "Écoute et choisis ce que tu entends", speak: t,
          ...makeOpts(t, allEx.filter((x) => x.pid !== p.id).map((x) => exPlain(x.ar)), [], true),
          explain: `${exHtml(e.ar)}<br><b>${esc(e.en)}</b> · ${esc(e.fr)}` });
      });
    });
    return qs;
  };
  GEN.phrasesAll = () => [...GEN.phrases(), ...GEN.cloze()];

  // Mastery: Leitner boxes 0..5
  const box = (k) => S.mastery[k] || 0;
  function updateMastery(k, ok) {
    S.mastery[k] = ok ? Math.min(5, box(k) + 1) : Math.max(0, box(k) - 2);
  }
  function lessonMastery(id) {
    const keys = uniq(GEN.mix([LESSONS.find((l) => l.id === id)]).map((q) => q.key));
    const tot = keys.reduce((s, k) => s + box(k), 0);
    return Math.round((tot / (keys.length * 5)) * 100);
  }
  function modeMastery(mode) {
    const keys = uniq(GEN[mode](lessonsSel()).map((q) => q.key));
    if (!keys.length) return 0;
    return Math.round((keys.reduce((s, k) => s + box(k), 0) / (keys.length * 5)) * 100);
  }

  function buildSet(mode, n) {
    let qs = GEN[mode](lessonsSel());
    // weighted sampling without replacement, one question per key max
    const out = [], usedKeys = new Set();
    qs = shuffle(qs);
    while (out.length < n && qs.length) {
      const weights = qs.map((q) => (usedKeys.has(q.key) ? 0.05 : 6 - box(q.key)));
      const total = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * total, i = 0;
      while ((r -= weights[i]) > 0) i++;
      i = Math.min(i, qs.length - 1);
      out.push(qs[i]); usedKeys.add(qs[i].key); qs.splice(i, 1);
    }
    return out;
  }

  // ---------- Badges ----------
  const BADGES = [
    { id: "first", ic: "🌱", name: "Bismillah", desc: "Termine ta première partie" },
    { id: "perfect", ic: "💯", name: "Sans faute", desc: "100 % de bonnes réponses" },
    { id: "combo10", ic: "🔥", name: "En feu", desc: "Combo de 10 d'affilée" },
    { id: "chrono15", ic: "⚡", name: "Éclair", desc: "15 bonnes réponses en Chrono" },
    { id: "pairs", ic: "🧠", name: "Mémoire d'éléphant", desc: "Paires sans aucune erreur" },
    { id: "verbs", ic: "🛠️", name: "Conjugueur", desc: "30 bonnes réponses en conjugaison" },
    { id: "streak3", ic: "📅", name: "Régulier", desc: "3 jours d'affilée" },
    { id: "xp1000", ic: "💎", name: "Millier", desc: "Atteins 1000 XP" },
    { id: "m1", ic: "👋", name: "Maître · Leçon 1", desc: "80 % de maîtrise de la leçon 1" },
    { id: "m2", ic: "👨‍👩‍👧", name: "Maître · Leçon 2", desc: "80 % de maîtrise de la leçon 2" },
    { id: "hadrami", ic: "🌴", name: "Ḥaḍramī", desc: "80 % de maîtrise des phrases du quotidien" },
    { id: "learn21", ic: "🗣️", name: "Bavard", desc: "Marque toutes les phrases comme apprises" }
  ];
  function checkBadges(ctx = {}) {
    const got = [];
    const give = (id) => { if (!S.badges.includes(id)) { S.badges.push(id); got.push(BADGES.find((b) => b.id === id)); } };
    if (S.stats.games >= 1) give("first");
    if (ctx.perfect) give("perfect");
    if (S.stats.bestCombo >= 10) give("combo10");
    if (S.stats.bestChrono >= 15) give("chrono15");
    if (ctx.pairsPerfect) give("pairs");
    if (S.stats.verbsOk >= 30) give("verbs");
    if (streak() >= 3) give("streak3");
    if (S.xp >= 1000) give("xp1000");
    if (lessonMastery(1) >= 80) give("m1");
    if (lessonMastery(2) >= 80) give("m2");
    if (PH.length && modeMastery("phrasesAll") >= 80) give("hadrami");
    if (PH.length && (S.learned || []).length >= PH.length) give("learn21");
    save();
    return got;
  }

  // ---------- Modes ----------
  const MODES = [
    { id: "mix", ic: "🚀", bg: "#C6F432", name: "Quiz Express", desc: "12 questions, tout mélangé. Le meilleur moyen de réviser.", tag: "Top", featured: true },
    { id: "meaning", ic: "📖", bg: "#ECE8FF", name: "Vocabulaire", desc: "Arabe ↔ français sur tous les mots et verbes." },
    { id: "plural", ic: "👥", bg: "#DCFAE6", name: "Pluriels", desc: "المُفْرَد ↔ الجَمْع : maîtrise les pluriels brisés." },
    { id: "synant", ic: "⚖️", bg: "#FFE8E5", name: "Synonymes & contraires", desc: "المُرَادِف et المُضَادّ de chaque mot." },
    { id: "verbs", ic: "🛠️", bg: "#FFF1D6", name: "Conjugaison", desc: "مضارع، أمر، مصدر، اسم فاعل، اسم مفعول, préposition." },
    { id: "expr", ic: "💬", bg: "#E0F2FE", name: "Expressions", desc: "Salutations et formules + mises en situation." },
    { id: "chrono", ic: "⏱️", bg: "#FFE8E5", name: "Chrono 60 s", desc: "Un maximum de bonnes réponses avant la fin du temps.", tag: "Défi" },
    { id: "pairs", ic: "🧩", bg: "#ECE8FF", name: "Paires", desc: "Relie chaque mot arabe à sa traduction, le plus vite possible." },
    { id: "flash", ic: "🃏", bg: "#DCFAE6", name: "Flashcards", desc: "Retourne les cartes et note ce que tu sais." },
    { id: "lex", ic: "📚", bg: "#F2F4F7", name: "Lexique", desc: "Toutes les fiches des leçons à consulter." }
  ];

  // ---------- Router ----------
  let cleanup = null;
  function go(view, arg) {
    if (cleanup) { cleanup(); cleanup = null; }
    confettiStop = true;
    window.scrollTo({ top: 0 });
    ({ home: renderHome, quiz: startQuiz, chrono: (m) => startQuiz(GEN[m] ? m : "mix", true), pairs: startPairs, flash: startFlash, lex: renderLex, phrases: renderPhrases }[view] || renderHome)(arg);
  }

  // ---------- Home ----------
  function renderHome() {
    const tab = S.tab || "cours";
    const li = levelInfo(S.xp);
    const dx = todayXP(), pct = Math.min(1, dx / DAILY_GOAL);
    const C = 2 * Math.PI * 36;
    const days = []; const d = new Date(); d.setDate(d.getDate() - 6);
    const names = ["D", "L", "M", "M", "J", "V", "S"];
    for (let i = 0; i < 7; i++) { days.push({ s: todayStr(d), n: names[d.getDay()], today: i === 6 }); d.setDate(d.getDate() + 1); }

    app.innerHTML = `
    <section class="hero fade-in">
      <div class="hero-main">
        <div class="eyebrow">${tab === "phrases" ? "Phrases du quotidien · حضرمي" : "Livre 1 · Leçons 1 & 2"}</div>
        <h1>${tab === "phrases" ? `Parle comme <span class="hl">au Hadramaout</span>.` : `Révise ton arabe <span class="hl">en jouant</span>.`}</h1>
        <p>${tab === "phrases" ? "Des phrases utiles tous les jours, avec des exemples, des quiz et l'audio. Chaque bonne réponse te rapporte de l'XP." : "Vocabulaire, pluriels, synonymes, conjugaison et expressions du دَفْتَرُ التَّبْيِيضِ. Chaque bonne réponse te rapporte de l'XP."}</p>
        <div class="lvl-row"><span>Niveau ${li.level} · ${titleFor(li.level)}</span><span>${li.cur} / ${li.need} XP</span></div>
        <div class="bar"><i style="width:${(li.cur / li.need) * 100}%"></i></div>
        <div class="btn-row">
          <button class="btn" data-go="quiz" data-mode="${tab === "phrases" ? "phrasesAll" : "mix"}">▶ Jouer maintenant</button>
          <button class="btn ghost" data-go="chrono" data-mode="${tab === "phrases" ? "phrasesAll" : "mix"}">⏱️ Défi chrono</button>
        </div>
      </div>
      <div class="hero-side">
        <div class="panel goal">
          <div class="ring">
            <svg width="84" height="84"><circle cx="42" cy="42" r="36" stroke="#ECE8FF" stroke-width="10" fill="none"/>
            <circle cx="42" cy="42" r="36" stroke="${pct >= 1 ? "#12B76A" : "#5B3DF5"}" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" style="transition:stroke-dashoffset .8s"/></svg>
            <div class="lbl">${pct >= 1 ? "✓" : Math.round(pct * 100) + "%"}</div>
          </div>
          <div><h3>Objectif du jour</h3><p>${dx} / ${DAILY_GOAL} XP aujourd'hui${pct >= 1 ? " — bravo, objectif atteint 🎯" : ""}</p></div>
        </div>
        <div class="panel">
          <h3>🔥 ${streak()} jour${streak() > 1 ? "s" : ""} d'affilée</h3>
          <div class="week">${days.map((x) => `<div class="day ${S.days.includes(x.s) ? "on" : ""} ${x.today ? "today" : ""}"><i>${S.days.includes(x.s) ? "🔥" : ""}</i>${x.n}</div>`).join("")}</div>
        </div>
      </div>
    </section>

    <div class="tabs" role="tablist">
      <button class="tab ${tab === "cours" ? "on" : ""}" data-tab="cours" role="tab">📚 Cours <small>Leçons 1 & 2</small></button>
      <button class="tab ${tab === "phrases" ? "on" : ""}" data-tab="phrases" role="tab">🌴 Phrases du quotidien <small>حضرمي</small></button>
    </div>
    ${tab === "phrases" ? phrasesHub() : `
    <div class="section-h"><div><h2>Leçons</h2><p>Choisis ce que tu veux réviser (une ou les deux).</p></div></div>
    <div class="lessons">
      ${LESSONS.map((l) => {
        const m = lessonMastery(l.id);
        return `<button class="lesson ${S.lessons.includes(l.id) ? "sel" : ""}" data-lesson="${l.id}">
          <span class="emo" style="background:${l.color}22">${l.emoji}</span>
          <span class="meta"><div class="t">Leçon ${l.id} · ${esc(l.fr)}</div><div class="ar">${esc(l.ar)}</div>
          <div class="mini-bar"><i style="width:${m}%"></i></div><div class="pct">Maîtrise ${m} % · ${l.nouns.length} mots · ${l.verbs.length} verbes · ${l.expressions.length} expressions</div></span>
          <span class="check">${S.lessons.includes(l.id) ? "✓" : ""}</span>
        </button>`;
      }).join("")}
      <button class="lesson ${S.lessons.length === LESSONS.length ? "sel" : ""}" data-lesson="all">
        <span class="emo" style="background:#FFB02022">🎯</span>
        <span class="meta"><div class="t">Les deux leçons</div><div class="ar">الدَّرْسَانِ</div><div class="pct">Révision complète</div></span>
        <span class="check">${S.lessons.length === LESSONS.length ? "✓" : ""}</span>
      </button>
    </div>

    <div class="section-h"><div><h2>Modes de jeu</h2><p>Les mots que tu rates reviennent plus souvent. Malin.</p></div></div>
    <div class="modes">
      ${MODES.map((m) => {
        const mm = GEN[m.id] ? modeMastery(m.id) : null;
        return `<button class="mode ${m.featured ? "featured" : ""}" data-mode="${m.id}" data-go="${["chrono", "pairs", "flash", "lex"].includes(m.id) ? m.id : "quiz"}">
          ${m.tag ? `<span class="tag">${m.tag}</span>` : ""}
          <div><span class="ic" style="background:${m.bg}">${m.ic}</span><h4>${m.name}</h4><p>${m.desc}</p></div>
          ${mm !== null ? `<div class="mini-bar" style="margin-top:14px"><i style="width:${mm}%"></i></div>` : ""}
        </button>`;
      }).join("")}
    </div>`}

    <div class="section-h"><div><h2>Badges</h2><p>${S.badges.length} / ${BADGES.length} débloqués</p></div></div>
    <div class="badges">
      ${BADGES.map((b) => `<div class="badge ${S.badges.includes(b.id) ? "" : "locked"}"><div class="b-ic">${b.ic}</div><b>${b.name}</b><small>${b.desc}</small></div>`).join("")}
    </div>
    <p class="foot">Contenu : Daftar At-Tabyeed, Livre 1 (Andalus Institute) · Progression sauvegardée sur cet appareil · <a href="#" id="reset">Réinitialiser</a> · version 7</p>
    `;

    app.querySelectorAll(".tab[data-tab]").forEach((b) => b.onclick = () => { sfx.tap(); S.tab = b.dataset.tab; save(); renderHome(); });
    app.querySelectorAll("[data-lesson]").forEach((b) => b.onclick = () => {
      sfx.tap();
      const v = b.dataset.lesson;
      if (v === "all") S.lessons = LESSONS.map((l) => l.id);
      else {
        const id = +v;
        if (S.lessons.length === LESSONS.length) S.lessons = [id];
        else if (S.lessons.includes(id)) S.lessons = S.lessons.length > 1 ? S.lessons.filter((x) => x !== id) : S.lessons;
        else S.lessons = [...S.lessons, id];
      }
      save(); renderHome();
    });
    app.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { sfx.tap(); go(b.dataset.go, b.dataset.mode); });
    $("#reset").onclick = (e) => {
      e.preventDefault();
      if (confirm("Effacer toute ta progression (XP, badges, maîtrise) ?")) { S = JSON.parse(JSON.stringify(defaults)); save(); refreshTop(); renderHome(); }
    };
  }

  // ---------- Phrases ----------
  const PH_MODES = [
    { go: "phrases", ic: "🗣️", bg: "#C6F432", name: "Apprendre", desc: "Les 21 phrases avec 3 exemples chacune, et l'audio.", featured: true, tag: "Start" },
    { go: "quiz", mode: "phrases", ic: "💡", bg: "#ECE8FF", name: "Quiz phrases", desc: "Phrase ↔ traduction, et le sens des exemples." },
    { go: "quiz", mode: "cloze", ic: "✍️", bg: "#FFF1D6", name: "Textes à trous", desc: "Retrouve la phrase qui manque dans l'exemple." },
    { go: "quiz", mode: "listen", ic: "🎧", bg: "#E0F2FE", name: "Écoute", desc: "Écoute l'audio et choisis ce que tu entends." },
    { go: "chrono", mode: "phrasesAll", ic: "⏱️", bg: "#FFE8E5", name: "Chrono phrases", desc: "60 secondes pour enchaîner un max de phrases.", tag: "Défi" }
  ];
  function phrasesHub() {
    const learned = (S.learned || []).length;
    const m = modeMastery("phrasesAll");
    return `
    <div class="ph-banner fade-in">
      <div><div class="eyebrow">Dialecte du Hadramaout · اللَّهْجَة الحَضْرَمِيَّة</div>
      <h3>${PH.length} phrases pour la vie de tous les jours</h3>
      <p>Chaque phrase a 3 exemples dans des situations différentes, avec la traduction en anglais et en français et l'audio.</p></div>
      <div class="ph-stats"><div><b>${learned}/${PH.length}</b><small>apprises</small></div><div><b>${m}%</b><small>maîtrise</small></div></div>
    </div>
    <div class="section-h"><div><h2>Modes</h2><p>Les phrases que tu rates reviennent plus souvent.</p></div></div>
    <div class="modes">
      ${PH_MODES.map((x) => {
        const mm = x.mode && GEN[x.mode] ? modeMastery(x.mode) : null;
        return `<button class="mode ${x.featured ? "featured" : ""}" data-go="${x.go}" ${x.mode ? `data-mode="${x.mode}"` : ""}>
          ${x.tag ? `<span class="tag">${x.tag}</span>` : ""}
          <div><span class="ic" style="background:${x.bg}">${x.ic}</span><h4>${x.name}</h4><p>${x.desc}</p></div>
          ${mm !== null ? `<div class="mini-bar" style="margin-top:14px"><i style="width:${mm}%"></i></div>` : ""}
        </button>`;
      }).join("")}
    </div>`;
  }

  function renderPhrases() {
    S.learned = S.learned || [];
    app.innerHTML = `<div class="fade-in">
      <div class="q-top"><button class="q-close" id="q-close">←</button>
        <h2 style="margin:0;font-family:var(--display);letter-spacing:-.02em;flex:1">Phrases du quotidien 🌴</h2>
        <span class="stat">${S.learned.length}/${PH.length} ✓</span></div>
      <p style="color:var(--ink-2);margin:-8px 0 18px">Touche 🔊 pour écouter. Les mots surlignés montrent la phrase dans chaque exemple. La voix est celle de ton appareil, donc l'accent n'est pas hadrami.</p>
      <div class="ph-list">
      ${PH.map((p) => {
        const ok = S.learned.includes(p.id);
        return `<article class="ph-card ${ok ? "done" : ""}" id="ph-${p.id}">
          <header>
            <span class="ph-num">${p.id}</span>
            <div class="ph-main"><div class="ar ph-ar">${esc(p.ar)}</div><div class="ph-tr">${esc(p.tr)}</div></div>
            <button class="speak-inline" data-say="${esc(p.ar)}" aria-label="Écouter">🔊</button>
          </header>
          <div class="ph-trans"><b>${esc(p.en)}</b><span>${esc(p.fr)}</span></div>
          ${p.note ? `<div class="ph-note">💡 ${esc(p.note)}</div>` : ""}
          <ol class="ph-ex">
            ${p.ex.map((e) => `<li><button class="speak-inline sm" data-say="${esc(exPlain(e.ar))}" aria-label="Écouter">🔊</button>
              <div><div class="ph-ex-ar">${exHtml(e.ar)}</div><div class="ph-ex-en">${esc(e.en)}</div><div class="ph-ex-fr">${esc(e.fr)}</div></div></li>`).join("")}
          </ol>
          <button class="btn ${ok ? "white" : "primary"} block ph-learn" data-id="${p.id}">${ok ? "✓ Apprise" : "Je la connais"}</button>
        </article>`;
      }).join("")}
      </div>
      <div class="res-actions" style="margin-top:20px"><button class="btn white" data-go2="home">🏠 Accueil</button><button class="btn" data-go2="quiz">▶ Quiz phrases</button></div>
    </div>`;
    $("#q-close").onclick = () => go("home");
    app.querySelectorAll("[data-say]").forEach((b) => b.onclick = () => speak(b.dataset.say));
    app.querySelectorAll("[data-go2]").forEach((b) => b.onclick = () => go(b.dataset.go2, "phrases"));
    app.querySelectorAll(".ph-learn").forEach((b) => b.onclick = () => {
      const id = +b.dataset.id;
      if (S.learned.includes(id)) S.learned = S.learned.filter((x) => x !== id);
      else {
        S.learned.push(id); sfx.good(); addXP(5); floatXP(5, b);
        S.mastery[`ph:${id}`] = Math.max(box(`ph:${id}`), 2);
        const nb = checkBadges();
        nb.forEach((x) => { toast(`${x.ic} Nouveau badge : ${x.name}`); confetti(); });
      }
      save();
      const card = $("#ph-" + id), ok = S.learned.includes(id);
      card.classList.toggle("done", ok);
      b.className = `btn ${ok ? "white" : "primary"} block ph-learn`; b.textContent = ok ? "✓ Apprise" : "Je la connais";
      $(".q-top .stat").textContent = `${S.learned.length}/${PH.length} ✓`;
    });
  }

  // ---------- Quiz ----------
  function startQuiz(mode = "mix", chrono = false) {
    const N = chrono ? 200 : 12;
    const qs = buildSet(mode, N);
    const st = { i: 0, hearts: 3, combo: 0, best: 0, ok: 0, xp: 0, wrong: [], locked: false, time: 60, answered: 0 };
    let timerId = null;

    function header() {
      return `<div class="q-top">
        <button class="q-close" id="q-close" aria-label="Quitter">✕</button>
        <div class="q-progress"><i style="width:${chrono ? (st.time / 60) * 100 : (st.i / qs.length) * 100}%"></i></div>
        ${chrono ? `<div class="timer ${st.time <= 10 ? "low" : ""}" id="timer">${st.time}s</div>` :
          `<div class="hearts">${[0, 1, 2].map((k) => `<span class="${k < st.hearts ? "" : "lost"}">❤️</span>`).join("")}</div>`}
      </div>`;
    }

    function render() {
      const q = qs[st.i];
      st.locked = false;
      app.innerHTML = `<div class="quiz fade-in">${header()}
        <div class="q-meta"><span class="q-kind">${q.kind}</span>${st.combo >= 2 ? `<span class="combo" id="combo">🔥 x${st.combo}</span>` : ""}</div>
        <div class="q-card">
          ${q.speak && !q.listen ? `<button class="speak" id="speak" aria-label="Écouter">🔊</button>` : ""}
          <p class="q-prompt">${q.prompt}</p>
          ${q.listen ? `<button class="play" id="play" aria-label="Écouter">▶</button>` :
            q.big ? `<div class="q-big ar ${q.big.length > 16 ? "long" : ""}">${esc(q.big)}</div>` : `<div class="q-big fr">${esc(q.bigFr)}</div>`}
          ${q.sub ? `<div class="q-sub">${esc(q.sub)}</div>` : ""}
        </div>
        <div class="options">
          ${q.options.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${k + 1}</span>${q.optAr ? AR(o) : esc(o)}</button>`).join("")}
        </div>
      </div>
      <div class="sheet" id="sheet"></div>`;
      $("#q-close").onclick = () => { if (confirm("Quitter la partie ? Ton XP gagné est conservé.")) finish(true); };
      if (q.speak && !q.listen) $("#speak").onclick = () => speak(q.speak);
      if (q.listen) { $("#play").onclick = () => speak(q.speak); setTimeout(() => speak(q.speak), 250); }
      app.querySelectorAll(".opt").forEach((b) => b.onclick = () => answer(+b.dataset.k));
    }

    function answer(k) {
      if (st.locked) return;
      st.locked = true;
      const q = qs[st.i];
      const chosen = q.options[k];
      const ok = chosen === q.answer;
      const btns = app.querySelectorAll(".opt");
      btns.forEach((b, j) => {
        b.disabled = true;
        if (q.options[j] === q.answer) b.classList.add("good");
        else if (j === k) b.classList.add("bad");
        else b.classList.add("dim");
      });
      updateMastery(q.key, ok);
      st.answered++;
      if (ok) {
        st.ok++; st.combo++; st.best = Math.max(st.best, st.combo);
        if (q.verb) S.stats.verbsOk++;
        const gain = 10 + Math.min(st.combo - 1, 5) * 2;
        st.xp += gain; addXP(gain); floatXP(gain, btns[k]);
        if (st.combo > 0 && st.combo % 5 === 0) { sfx.combo(); toast(`🔥 Combo x${st.combo} ! Bonus d'XP`); } else sfx.good();
        if (chrono) st.time = Math.min(60, st.time + 2);
      } else {
        st.combo = 0; sfx.bad();
        st.wrong.push(q);
        if (!chrono) st.hearts--;
        else st.time = Math.max(0, st.time - 3);
      }
      S.stats.bestCombo = Math.max(S.stats.bestCombo, st.best);
      save();

      if (chrono) {
        // quick flow: brief flash then next
        setTimeout(() => next(), ok ? 450 : 1100);
        return;
      }
      const praise = pick(["Excellent !", "Bien joué !", "Parfait !", "Tbarkallah !", "Yes !", "Masha'Allah !"]);
      const sh = $("#sheet");
      sh.className = `sheet ${ok ? "good" : "bad"}`;
      sh.innerHTML = `<div class="sheet-in">
        <div class="face">${ok ? pick(["🎉", "😎", "🤩", "✨"]) : pick(["😬", "🙈", "💡"])}</div>
        <div class="txt"><h4>${ok ? praise : "Pas tout à fait…"}</h4><p class="ex">${ok ? "" : `Bonne réponse : ${q.optAr ? AR(q.answer) : `<b>${esc(q.answer)}</b>`}<br>`}${q.explain}</p></div>
        <button class="btn" id="next">${st.hearts <= 0 ? "Voir les résultats" : "Continuer"} ↵</button>
      </div>`;
      requestAnimationFrame(() => sh.classList.add("show"));
      $("#next").onclick = next;
      $("#next").focus({ preventScroll: true });
    }

    function next() {
      st.i++;
      if ((!chrono && (st.i >= qs.length || st.hearts <= 0)) || (chrono && (st.time <= 0 || st.i >= qs.length))) return finish();
      render();
    }

    function finish(quit = false) {
      clearInterval(timerId); timerId = null;
      document.removeEventListener("keydown", onKey);
      cleanup = null;
      if (quit && st.answered === 0) return go("home");
      S.stats.games++;
      const total = chrono ? st.answered : st.answered;
      const acc = total ? Math.round((st.ok / total) * 100) : 0;
      let bonus = 0;
      const perfect = !chrono && !quit && st.ok === qs.length;
      if (perfect) { bonus = 50; st.xp += bonus; addXP(bonus); }
      if (chrono) S.stats.bestChrono = Math.max(S.stats.bestChrono, st.ok);
      save();
      const newB = checkBadges({ perfect });
      const stars = chrono ? (st.ok >= 20 ? 3 : st.ok >= 12 ? 2 : st.ok >= 5 ? 1 : 0) : (acc >= 95 ? 3 : acc >= 75 ? 2 : acc >= 50 ? 1 : 0);
      renderResults({
        title: chrono ? `${st.ok} bonnes réponses !` : st.hearts <= 0 ? "Plus de cœurs 💔" : perfect ? "Sans faute !" : "Partie terminée",
        sub: chrono ? `Ton record : ${S.stats.bestChrono}` : perfect ? `+${bonus} XP de bonus perfection 🎁` : "Les mots ratés reviendront plus souvent.",
        stars, kpis: [["XP", "+" + st.xp, "p"], ["Précision", acc + "%", "y"], ["Combo max", "x" + st.best, ""]],
        badges: newB, wrong: st.wrong, again: () => go(chrono ? "chrono" : "quiz", mode)
      });
    }

    function onKey(e) {
      if (st.locked) {
        if ((e.key === "Enter" || e.key === " ") && $("#next")) { e.preventDefault(); $("#next").click(); }
        return;
      }
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4) answer(n - 1);
    }
    document.addEventListener("keydown", onKey);
    cleanup = () => { clearInterval(timerId); document.removeEventListener("keydown", onKey); };

    if (!qs.length) { toast("Pas de questions pour ce mode avec ces leçons"); return go("home"); }
    render();
    if (chrono) {
      timerId = setInterval(() => {
        st.time--;
        const t = $("#timer"), bar = $(".q-progress i");
        if (t) { t.textContent = st.time + "s"; t.classList.toggle("low", st.time <= 10); }
        if (bar) bar.style.width = (st.time / 60) * 100 + "%";
        if (st.time <= 0) finish();
      }, 1000);
    }
  }

  function renderResults({ title, sub, stars, kpis, badges, wrong, again }) {
    sfx.end();
    if (stars >= 2) setTimeout(confetti, 200);
    const seen = new Set();
    const rev = (wrong || []).filter((q) => (seen.has(q.key) ? false : seen.add(q.key)));
    app.innerHTML = `<div class="results fade-in">
      <div class="trophy">${stars === 3 ? "🏆" : stars === 2 ? "🥈" : stars === 1 ? "🥉" : "💪"}</div>
      <div class="stars">${[0, 1, 2].map((i) => `<span class="${i < stars ? "" : "off"}" style="animation-delay:${.2 + i * .15}s">⭐</span>`).join("")}</div>
      <h2>${title}</h2><p>${sub}</p>
      <div class="kpis">${kpis.map(([a, b, c]) => `<div class="kpi ${c}"><small>${a}</small><b>${b}</b></div>`).join("")}</div>
      ${badges.length ? `<div class="new-badges">${badges.map((b) => `<div class="new-badge">${b.ic} Nouveau badge : ${b.name}</div>`).join("")}</div>` : ""}
      ${rev.length ? `<div class="review"><h3>À revoir (${rev.length})</h3>${rev.map((q) => `<div class="rev-item"><span>${q.label ? AR(q.label) : q.big ? AR(q.big) : esc(q.bigFr)}</span><span>${q.optAr ? AR(q.answer) : `<b>${esc(q.answer)}</b>`}</span></div>`).join("")}</div>` : ""}
      <div class="res-actions"><button class="btn white" id="home">🏠 Accueil</button><button class="btn" id="again">↻ Rejouer</button></div>
    </div>`;
    $("#home").onclick = () => go("home");
    $("#again").onclick = again;
    if (badges.length) setTimeout(confetti, 600);
  }

  // ---------- Pairs ----------
  function startPairs() {
    const items = shuffle([
      ...allNouns().map((n) => ({ k: "m:" + n.ar, ar: n.ar, fr: n.fr })),
      ...allVerbs().map((v) => ({ k: "mv:" + v.past, ar: v.past, fr: v.fr })),
      ...allExpr().map((e) => ({ k: "e:" + e.ar, ar: e.ar, fr: e.fr }))
    ]);
    const ROUNDS = 3, PER = 5;
    let round = 0, errors = 0, found = 0, xp = 0, start = Date.now(), sel = null, timerId;
    const rounds = Array.from({ length: ROUNDS }, (_, r) => items.slice(r * PER, r * PER + PER));

    function render() {
      const set = rounds[round];
      const left = shuffle(set), right = shuffle(set);
      app.innerHTML = `<div class="quiz fade-in">
        <div class="q-top"><button class="q-close" id="q-close">✕</button>
        <div class="q-progress"><i style="width:${((round * PER + 0) / (ROUNDS * PER)) * 100}%"></i></div>
        <div class="timer" id="timer">0s</div></div>
        <div class="q-meta"><span class="q-kind">Paires · manche ${round + 1}/${ROUNDS}</span><span class="q-kind" style="background:#FFE8E5;color:#912018">${errors} erreur${errors > 1 ? "s" : ""}</span></div>
        <div class="pairs">
          <div class="pair-col">${left.map((x) => `<button class="tile" data-k="${esc(x.k)}" data-side="ar">${AR(x.ar)}</button>`).join("")}</div>
          <div class="pair-col">${right.map((x) => `<button class="tile" data-k="${esc(x.k)}" data-side="fr">${esc(x.fr)}</button>`).join("")}</div>
        </div></div>`;
      $("#q-close").onclick = () => go("home");
      let left_n = PER;
      app.querySelectorAll(".tile").forEach((t) => t.onclick = () => {
        if (t.classList.contains("ok")) return;
        if (!sel) { sel = t; t.classList.add("sel"); sfx.tap(); return; }
        if (sel === t) { t.classList.remove("sel"); sel = null; return; }
        if (sel.dataset.side === t.dataset.side) { sel.classList.remove("sel"); sel = t; t.classList.add("sel"); sfx.tap(); return; }
        const a = sel, b = t; sel = null; a.classList.remove("sel");
        if (a.dataset.k === b.dataset.k) {
          a.classList.add("ok"); b.classList.add("ok"); sfx.good(); found++; left_n--;
          updateMastery(a.dataset.k, true); xp += 8; addXP(8); floatXP(8, b);
          $(".q-progress i").style.width = ((round * PER + (PER - left_n)) / (ROUNDS * PER)) * 100 + "%";
          if (left_n === 0) setTimeout(() => { round++; round < ROUNDS ? render() : end(); }, 650);
        } else {
          errors++; sfx.bad(); [a, b].forEach((x) => { x.classList.add("ko"); setTimeout(() => x.classList.remove("ko"), 400); });
          const e = app.querySelectorAll(".q-kind")[1]; if (e) e.textContent = `${errors} erreur${errors > 1 ? "s" : ""}`;
        }
      });
    }
    function end() {
      clearInterval(timerId); cleanup = null;
      const secs = Math.round((Date.now() - start) / 1000);
      S.stats.games++;
      const perfect = errors === 0;
      if (perfect) { xp += 30; addXP(30); }
      save();
      const badges = checkBadges({ pairsPerfect: perfect });
      const stars = errors === 0 ? 3 : errors <= 3 ? 2 : 1;
      renderResults({ title: perfect ? "Mémoire parfaite !" : "Toutes les paires trouvées !", sub: `${found} paires en ${secs} secondes`,
        stars, kpis: [["XP", "+" + xp, "p"], ["Temps", secs + "s", "y"], ["Erreurs", errors, ""]], badges, wrong: [], again: () => go("pairs") });
    }
    if (items.length < ROUNDS * PER) { toast("Pas assez de mots"); return go("home"); }
    render();
    timerId = setInterval(() => { const t = $("#timer"); if (t) t.textContent = Math.round((Date.now() - start) / 1000) + "s"; }, 500);
    cleanup = () => clearInterval(timerId);
  }

  // ---------- Flashcards ----------
  function startFlash() {
    const cards = shuffle([
      ...allNouns().map((n) => ({ k: "m:" + n.ar, ar: n.ar, fr: n.fr, en: n.en,
        det: [n.pl.length ? ["Pluriel", n.pl.join(" / ")] : null, n.syn ? ["Synonyme", n.syn.ar + (n.syn.pl ? " ← " + n.syn.pl : "")] : null, n.ant ? ["Contraire", n.ant.ar + (n.ant.pl ? " ← " + n.ant.pl : "")] : null].filter(Boolean) })),
      ...allVerbs().map((v) => ({ k: "mv:" + v.past, ar: v.past, fr: v.fr, en: v.en, det: [["", `${v.harf !== "—" ? v.harf + " · " : ""}${v.mud} · ${v.amr} · ${v.masdar}`], ["", `${v.fail} · ${v.maful}`]] })),
      ...allExpr().map((e) => ({ k: "e:" + e.ar, ar: e.ar, fr: e.fr, en: e.en, det: e.example ? [["Exemple", e.example]] : [] }))
    ]).sort((a, b) => box(a.k) - box(b.k)).slice(0, 15);
    let i = 0, known = 0, xp = 0;
    const review = [];

    function render() {
      const c = cards[i];
      app.innerHTML = `<div class="quiz fade-in">
        <div class="q-top"><button class="q-close" id="q-close">✕</button>
        <div class="q-progress"><i style="width:${(i / cards.length) * 100}%"></i></div>
        <div class="timer">${i + 1}/${cards.length}</div></div>
        <div class="flash-wrap"><div class="flash" id="card">
          <div class="face-f"><button class="speak" id="speak">🔊</button><div class="ar">${esc(c.ar)}</div><div class="hint">Touche la carte pour la retourner (ou Espace)</div></div>
          <div class="face-b"><h3>${esc(c.fr)}</h3><div style="opacity:.6;font-size:14px">${esc(c.en)}</div>
            ${c.det.map(([l, a]) => `<div class="det">${l ? esc(l) + " " : ""}${AR(a)}</div>`).join("")}
          </div>
        </div></div>
        <div class="flash-actions"><button class="btn again" id="again">😕 À revoir</button><button class="btn know" id="know">😎 Je sais</button></div>
      </div>`;
      $("#card").onclick = (e) => { if (e.target.id !== "speak") $("#card").classList.toggle("flip"); };
      $("#speak").onclick = () => speak(c.ar);
      $("#q-close").onclick = () => go("home");
      $("#know").onclick = () => grade(true);
      $("#again").onclick = () => grade(false);
    }
    function grade(ok) {
      const c = cards[i];
      updateMastery(c.k, ok);
      if (ok) { known++; xp += 5; addXP(5); sfx.good(); } else { sfx.bad(); review.push({ key: c.k, big: c.ar, answer: c.fr, optAr: false }); }
      save();
      i++;
      if (i >= cards.length) {
        S.stats.games++; save();
        const badges = checkBadges();
        const pct = Math.round((known / cards.length) * 100);
        cleanup = null; document.removeEventListener("keydown", onKey);
        return renderResults({ title: "Paquet terminé !", sub: `Tu connais ${known} cartes sur ${cards.length}`, stars: pct >= 90 ? 3 : pct >= 65 ? 2 : pct >= 35 ? 1 : 0,
          kpis: [["XP", "+" + xp, "p"], ["Connues", pct + "%", "y"], ["À revoir", review.length, ""]], badges, wrong: review, again: () => go("flash") });
      }
      render();
    }
    function onKey(e) {
      if (e.key === " ") { e.preventDefault(); $("#card") && $("#card").classList.toggle("flip"); }
      if (e.key === "ArrowRight") grade(true);
      if (e.key === "ArrowLeft") grade(false);
    }
    document.addEventListener("keydown", onKey);
    cleanup = () => document.removeEventListener("keydown", onKey);
    render();
  }

  // ---------- Lexique ----------
  function renderLex(tab = "nouns") {
    const ls = lessonsSel();
    const tabs = [["nouns", "📖 Mots"], ["verbs", "🛠️ Verbes"], ["expr", "💬 Expressions"]];
    let body = "";
    if (tab === "nouns") {
      body = `<div class="lex">${allNouns(ls).map((n) => `<div class="lex-row">
        <div><div class="fr">${esc(n.fr)}</div><div class="en">${esc(n.en)} · Leçon ${n.lesson}</div></div>
        <div class="main ar">${esc(n.ar)}</div>
        ${n.pl.length || n.syn || n.ant ? `<div class="extra">
          ${n.pl.length ? `<span class="pill">Pluriel ${n.pl.map(AR).join(" / ")}</span>` : ""}
          ${n.syn ? `<span class="pill s">Synonyme ${AR(n.syn.ar)}${n.syn.pl ? " → " + AR(n.syn.pl) : ""}</span>` : ""}
          ${n.ant ? `<span class="pill a">Contraire ${AR(n.ant.ar)}${n.ant.pl ? " → " + AR(n.ant.pl) : ""}</span>` : ""}
        </div>` : ""}
      </div>`).join("")}</div>`;
    } else if (tab === "verbs") {
      body = `<div class="table-scroll"><table class="verb-table" dir="rtl"><thead><tr>
        <th>المَاضِي</th><th>الحَرْفُ</th><th>المُضَارِعُ</th><th>الأَمْرُ</th><th>المَصْدَرُ</th><th>اسْمُ الفَاعِلِ</th><th>اسْمُ المَفْعُولِ</th><th>Sens</th></tr></thead><tbody>
        ${allVerbs(ls).map((v) => `<tr><td class="ar">${esc(v.past)}</td><td class="ar">${esc(v.harf)}</td><td class="ar">${esc(v.mud)}</td><td class="ar">${esc(v.amr)}</td><td class="ar">${esc(v.masdar)}</td><td class="ar">${esc(v.fail)}</td><td class="ar">${esc(v.maful)}</td><td dir="ltr">${esc(v.fr)}</td></tr>`).join("")}
        </tbody></table></div>`;
    } else {
      body = `<div class="lex">${allExpr(ls).map((e) => `<div class="lex-row"><div><div class="fr">${esc(e.fr)}</div><div class="en">${esc(e.en)} · Leçon ${e.lesson}</div></div><div class="main ar">${esc(e.ar)}</div>${e.example ? `<div class="extra"><span class="pill">Exemple ${AR(e.example)}</span></div>` : ""}</div>`).join("")}</div>`;
    }
    app.innerHTML = `<div class="fade-in">
      <div class="q-top"><button class="q-close" id="q-close">←</button><h2 style="margin:0;font-family:var(--display);letter-spacing:-.02em">Lexique · Leçon${ls.length > 1 ? "s" : ""} ${ls.map((l) => l.id).join(" & ")}</h2></div>
      <div class="lex-tabs">${tabs.map(([k, n]) => `<button class="chip ${k === tab ? "on" : ""}" data-tab="${k}">${n}</button>`).join("")}</div>
      ${body}</div>`;
    $("#q-close").onclick = () => go("home");
    app.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => renderLex(b.dataset.tab));
    app.querySelectorAll(".lex-row .main").forEach((el) => { el.style.cursor = "pointer"; el.title = "Écouter"; el.onclick = () => speak(el.textContent); });
  }

  // ---------- Boot ----------
  $("#btn-sound").onclick = () => { S.sound = !S.sound; save(); refreshTop(); if (S.sound) sfx.tap(); };
  $("#topbar .brand").onclick = () => go("home");
  refreshTop();
  go("home");
})();
