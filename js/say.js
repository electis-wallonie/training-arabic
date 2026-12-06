// Texte à faire lire par la voix + identifiant des fichiers audio.
// Partagé entre l'app (navigateur) et le générateur d'audios (scripts/audio-list.js).
(function (root) {
  // Adapte l'écriture dialectale pour la voix (l'affichage ne change pas).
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

  // Clé d'un texte (sans crochets ni « … ») et son empreinte = nom du fichier MP3.
  function audioKey(t) { return String(t).replace(/[\[\]…]/g, "").replace(/\s+/g, " ").trim(); }
  function audioId(t) {
    const k = audioKey(t); let h = 0x811c9dc5;
    for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, "0");
  }
  const api = { sayText, audioKey, audioId };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SAY = api;
})(typeof window !== "undefined" ? window : globalThis);
