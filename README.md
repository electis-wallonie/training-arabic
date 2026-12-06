# tabyeed. — Révise ton arabe en jouant

Web app de quiz gamifiés pour réviser les **leçons 1 et 2** du *Daftar At-Tabyeed* (Livre 1) :

- **Leçon 1 · التَّحِيَّةُ وَالتَّعَارُفُ** — salutations & présentations
- **Leçon 2 · الأُسْرَةُ** — la famille

## Onglet « Phrases du quotidien » 🌴

21 phrases de tous les jours en **dialecte hadrami** (Hadramaout), chacune avec 3 exemples (anglais + français) et l'audio (voix de l'appareil).
Modes : Apprendre, Quiz phrases, Textes à trous, Écoute, Chrono phrases. Données dans `js/phrases.js`.

## Modes de jeu

| Mode | Contenu |
|---|---|
| 🚀 Quiz Express | 12 questions mélangées |
| 📖 Vocabulaire | arabe ↔ français (mots et verbes) |
| 👥 Pluriels | المُفْرَد ↔ الجَمْع |
| ⚖️ Synonymes & contraires | المُرَادِف / المُضَادّ |
| 🛠️ Conjugaison | مضارع، أمر، مصدر، اسم فاعل، اسم مفعول, préposition |
| 💬 Expressions | formules + mises en situation |
| ⏱️ Chrono 60 s | un max de bonnes réponses (+2 s si juste, −3 s si faux) |
| 🧩 Paires | relier arabe ↔ français |
| 🃏 Flashcards | cartes à retourner |
| 📚 Lexique | toutes les fiches |

## Gamification

XP, niveaux, combos, 3 cœurs par partie, objectif quotidien, série de jours 🔥, 10 badges, confettis et sons.
Les mots ratés reviennent plus souvent (répétition espacée type Leitner). La progression est sauvegardée dans le navigateur (localStorage).

Raccourcis clavier : `1`–`4` pour répondre, `Entrée` pour continuer, `Espace` pour retourner une flashcard, `←` / `→` pour la noter.

## Lancer

Aucune installation : ouvre `index.html` dans un navigateur, ou active **GitHub Pages** (Settings → Pages → branche `main`, dossier `/ (root)`).

Pour ajouter les leçons suivantes, complète `js/data.js` en suivant la même structure.
