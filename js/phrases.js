// Phrases du quotidien en dialecte hadrami (حضرمي).
// Dans les exemples, la partie entre [crochets] est la phrase étudiée (surlignée dans l'app, masquée dans les textes à trous).

window.PHRASES = [
  { id: 1, ar: "بَغَيْت…", tr: "baghayt…", en: "I want…", fr: "Je veux…",
    note: "En hadrami, on dit « بغيت » (au passé) pour exprimer une envie présente.",
    ex: [
      { ar: "[بَغَيْت] شَاهِي بِالحَلِيب", en: "I want tea with milk", fr: "Je veux un thé au lait" },
      { ar: "[بَغَيْت] أَسِير السُّوق الحِين", en: "I want to go to the market now", fr: "Je veux aller au marché maintenant" },
      { ar: "[بَغَيْت] أَكَلِّمَك فِي شِي مُهِمّ", en: "I want to talk to you about something important", fr: "Je veux te parler de quelque chose d'important" }
    ] },
  { id: 2, ar: "مَا بَغَيْت", tr: "mā baghayt", en: "I don't want (it)", fr: "Je ne veux pas",
    ex: [
      { ar: "[مَا بَغَيْت] سُكَّر فِي الشَّاهِي", en: "I don't want sugar in the tea", fr: "Je ne veux pas de sucre dans le thé" },
      { ar: "[مَا بَغَيْت] أَسِير اليَوْم، أَنَا تَعْبَان", en: "I don't want to go today, I'm tired", fr: "Je ne veux pas y aller aujourd'hui, je suis fatigué" },
      { ar: "شُكْرًا، [مَا بَغَيْت] شِي", en: "Thanks, I don't want anything", fr: "Merci, je ne veux rien" }
    ] },
  { id: 3, ar: "وِيش بَغَيْت؟", tr: "wīsh baghayt?", en: "What do you want?", fr: "Qu'est-ce que tu veux ?",
    note: "« ويش » = quoi. On entend aussi « وا بغيت؟ ».",
    ex: [
      { ar: "[وِيش بَغَيْت] تَاكُل اليَوْم؟", en: "What do you want to eat today?", fr: "Qu'est-ce que tu veux manger aujourd'hui ?" },
      { ar: "[وِيش بَغَيْت] مِن السُّوق؟", en: "What do you want from the market?", fr: "Qu'est-ce que tu veux du marché ?" },
      { ar: "قُل لِي، [وِيش بَغَيْت]؟", en: "Tell me, what do you want?", fr: "Dis-moi, qu'est-ce que tu veux ?" }
    ] },
  { id: 4, ar: "مَا فَهِمْت", tr: "mā fahimt", en: "I didn't understand", fr: "Je n'ai pas compris",
    ex: [
      { ar: "سَامِحْنِي، [مَا فَهِمْت]", en: "Sorry, I didn't understand", fr: "Désolé, je n'ai pas compris" },
      { ar: "[مَا فَهِمْت] وِيش قَال الأُسْتَاذ", en: "I didn't understand what the teacher said", fr: "Je n'ai pas compris ce qu'a dit le prof" },
      { ar: "[مَا فَهِمْت] الدَّرْس حَقّ اليَوْم", en: "I didn't understand today's lesson", fr: "Je n'ai pas compris la leçon d'aujourd'hui" }
    ] },
  { id: 5, ar: "مَا دَرَيْت", tr: "mā darayt", en: "I don't know", fr: "Je ne sais pas",
    ex: [
      { ar: "[مَا دَرَيْت] وِين المِفْتَاح", en: "I don't know where the key is", fr: "Je ne sais pas où est la clé" },
      { ar: "[مَا دَرَيْت]، اِسْأَل أَبُوي", en: "I don't know, ask my father", fr: "Je ne sais pas, demande à mon père" },
      { ar: "[مَا دَرَيْت] مَتَى بَا يِجِي", en: "I don't know when he'll come", fr: "Je ne sais pas quand il viendra" }
    ] },
  { id: 6, ar: "عِيدْهَا مَرَّه ثَانْيَه", tr: "ʿīdhā marra thānya", en: "Say it again", fr: "Répète encore une fois",
    ex: [
      { ar: "مَا سْمِعْت، [عِيدْهَا مَرَّه ثَانْيَه]", en: "I didn't hear, say it again", fr: "Je n'ai pas entendu, répète" },
      { ar: "[عِيدْهَا مَرَّه ثَانْيَه] بِشْوَيش", en: "Say it again slowly", fr: "Répète doucement" },
      { ar: "الرَّقْم حَقَّك؟ [عِيدْه مَرَّه ثَانْيَه]", en: "Your number? Say it again", fr: "Ton numéro ? Redis-le" }
    ] },
  { id: 7, ar: "تْكَلَّم عَلَى مَهْلَك", tr: "tkallam ʿalā mahlak", en: "Speak slowly", fr: "Parle doucement",
    ex: [
      { ar: "[تْكَلَّم عَلَى مَهْلَك]، أَنَا أَتْعَلَّم عَرَبِي", en: "Speak slowly, I'm learning Arabic", fr: "Parle doucement, j'apprends l'arabe" },
      { ar: "[تْكَلَّم عَلَى مَهْلَك] يَا خُوي، مَا فَهِمْت", en: "Speak slowly, brother, I didn't understand", fr: "Parle doucement, mon frère, je n'ai pas compris" },
      { ar: "لَو سَمَحْت، [تْكَلَّم عَلَى مَهْلَك]", en: "Please speak slowly", fr: "S'il te plaît, parle doucement" }
    ] },
  { id: 8, ar: "وِين أَنْت؟", tr: "wīn ant?", en: "Where are you?", fr: "Tu es où ?",
    ex: [
      { ar: "[وِين أَنْت]؟ أَنَا أَنْتَظِرَك عِنْد المَسْجِد", en: "Where are you? I'm waiting for you at the mosque", fr: "Tu es où ? Je t'attends à la mosquée" },
      { ar: "[وِين أَنْت] الحِين؟", en: "Where are you now?", fr: "Tu es où maintenant ?" },
      { ar: "يَا خُوي [وِين أَنْت]؟ كُذ تْأَخَّرْت", en: "Bro, where are you? You're already late", fr: "Frère, tu es où ? Tu es déjà en retard" }
    ] },
  { id: 9, ar: "أَنَا فِي الطَّرِيق", tr: "anā fi ṭ-ṭarīg", en: "I'm on my way", fr: "Je suis en route",
    ex: [
      { ar: "[أَنَا فِي الطَّرِيق]، خَمْس دَقَايِق وَأَوْصَل", en: "I'm on my way, five minutes and I'm there", fr: "Je suis en route, j'arrive dans cinq minutes" },
      { ar: "لَا تِقْلَق، [أَنَا فِي الطَّرِيق]", en: "Don't worry, I'm on my way", fr: "T'inquiète pas, je suis en route" },
      { ar: "[أَنَا فِي الطَّرِيق] لِلْبَيْت", en: "I'm on my way home", fr: "Je suis en route pour la maison" }
    ] },
  { id: 10, ar: "كُذ وَصَلْت", tr: "kudh waṣalt", en: "I've (already) arrived", fr: "Je suis (déjà) arrivé",
    note: "« كُذ » (kudh / gudh) = déjà. C'est un mot typique du Hadramaout.",
    ex: [
      { ar: "[كُذ وَصَلْت]، وِين أَنْت؟", en: "I've arrived, where are you?", fr: "Je suis arrivé, tu es où ?" },
      { ar: "[كُذ وَصَلْت] البَيْت، الحَمْدُ لِلَّه", en: "I've arrived home, praise be to God", fr: "Je suis arrivé à la maison, al-hamdoulillah" },
      { ar: "اِنْزِل، [كُذ وَصَلْت] عِنْد البَاب", en: "Come down, I'm at the door", fr: "Descends, je suis devant la porte" }
    ] },
  { id: 11, ar: "بَاتْأَخَّر شْوَيَّه", tr: "bātakhkhar shwayya", en: "I'll be a bit late", fr: "Je vais être un peu en retard",
    note: "« با » devant le verbe = futur (بَاتْأَخَّر = je vais être en retard).",
    ex: [
      { ar: "سَامِحْنِي، [بَاتْأَخَّر شْوَيَّه] اليَوْم", en: "Sorry, I'll be a bit late today", fr: "Désolé, je vais être un peu en retard aujourd'hui" },
      { ar: "[بَاتْأَخَّر شْوَيَّه]، الطَّرِيق زَحْمَه", en: "I'll be a bit late, there's traffic", fr: "Je vais être un peu en retard, il y a des bouchons" },
      { ar: "قُل لِلأُسْتَاذ [بَاتْأَخَّر شْوَيَّه]", en: "Tell the teacher I'll be a bit late", fr: "Dis au prof que je vais être un peu en retard" }
    ] },
  { id: 12, ar: "اِصْبِر شْوَيَّه", tr: "iṣbir shwayya", en: "Wait a bit", fr: "Attends un peu",
    ex: [
      { ar: "[اِصْبِر شْوَيَّه]، بَاجِي مَعَك", en: "Wait a bit, I'll come with you", fr: "Attends un peu, je viens avec toi" },
      { ar: "[اِصْبِر شْوَيَّه]، الأَكْل بَا يِجْهَز", en: "Wait a bit, the food is almost ready", fr: "Attends un peu, le repas va être prêt" },
      { ar: "[اِصْبِر شْوَيَّه] يَا خُوي، أَنَا مَشْغُول", en: "Wait a bit, bro, I'm busy", fr: "Attends un peu, frère, je suis occupé" }
    ] },
  { id: 13, ar: "اِتَّصِل لِي", tr: "ittaṣil lī", en: "Call me", fr: "Appelle-moi",
    note: "« لا » peut vouloir dire « quand / si » : لا وصلت = quand tu arrives.",
    ex: [
      { ar: "[اِتَّصِل لِي] لَا وَصَلْت", en: "Call me when you arrive", fr: "Appelle-moi quand tu arrives" },
      { ar: "[اِتَّصِل لِي] بَعْد المَغْرِب", en: "Call me after Maghrib", fr: "Appelle-moi après le Maghrib" },
      { ar: "مَا مَعِي رَصِيد، [اِتَّصِل لِي] أَنْت", en: "I have no credit, you call me", fr: "Je n'ai pas de crédit, appelle-moi toi" }
    ] },
  { id: 14, ar: "بِكَم ذَا؟", tr: "bikam dhā?", en: "How much is this?", fr: "C'est combien ?",
    ex: [
      { ar: "[بِكَم ذَا] القَمِيص؟", en: "How much is this shirt?", fr: "Combien coûte cette chemise ?" },
      { ar: "[بِكَم ذَا] العَسَل الدَّوْعَنِي؟", en: "How much is this Do'ani honey?", fr: "Combien coûte ce miel de Do'an ?" },
      { ar: "[بِكَم ذَا] كِيلُو التَّمْر؟", en: "How much is this kilo of dates?", fr: "Combien le kilo de dattes ?" }
    ] },
  { id: 15, ar: "غَالِي كْثِير", tr: "ghālī kthīr", en: "It's too expensive", fr: "C'est trop cher",
    ex: [
      { ar: "لَا، ذَا [غَالِي كْثِير]", en: "No, this is too expensive", fr: "Non, c'est trop cher" },
      { ar: "[غَالِي كْثِير]، نَقِّص شْوَيَّه", en: "Too expensive, lower it a bit", fr: "Trop cher, baisse un peu" },
      { ar: "العَسَل [غَالِي كْثِير] ذِي السَّنَه", en: "Honey is really expensive this year", fr: "Le miel est très cher cette année" }
    ] },
  { id: 16, ar: "يِصْلَح؟", tr: "yiṣlaḥ?", en: "Is it OK? / Can I?", fr: "C'est possible ? / Je peux ?",
    ex: [
      { ar: "[يِصْلَح] أَجْلِس هِنَا؟", en: "Can I sit here?", fr: "Je peux m'asseoir ici ?" },
      { ar: "[يِصْلَح] أَسِير مَعَك؟", en: "Can I go with you?", fr: "Je peux venir avec toi ?" },
      { ar: "[يِصْلَح] كِذَا وَلَّا لَا؟", en: "Is it OK like this or not?", fr: "C'est bon comme ça ou pas ?" }
    ] },
  { id: 17, ar: "تِقْدَر تْسَاعِدْنِي؟", tr: "tigdar tsāʿidnī?", en: "Can you help me?", fr: "Tu peux m'aider ?",
    ex: [
      { ar: "لَو سَمَحْت، [تِقْدَر تْسَاعِدْنِي]؟", en: "Excuse me, can you help me?", fr: "S'il vous plaît, vous pouvez m'aider ?" },
      { ar: "[تِقْدَر تْسَاعِدْنِي] أَشِلّ الشَّنْطَه؟", en: "Can you help me carry the bag?", fr: "Tu peux m'aider à porter le sac ?" },
      { ar: "[تِقْدَر تْسَاعِدْنِي] فِي الوَاجِب؟", en: "Can you help me with the homework?", fr: "Tu peux m'aider pour les devoirs ?" }
    ] },
  { id: 18, ar: "وِيش تْسَوِّي؟", tr: "wīsh tsawwī?", en: "What are you doing?", fr: "Qu'est-ce que tu fais ?",
    ex: [
      { ar: "[وِيش تْسَوِّي] الحِين؟", en: "What are you doing now?", fr: "Qu'est-ce que tu fais maintenant ?" },
      { ar: "[وِيش تْسَوِّي] هِنَا؟", en: "What are you doing here?", fr: "Qu'est-ce que tu fais ici ?" },
      { ar: "[وِيش تْسَوِّي] بُكْرَه؟", en: "What are you doing tomorrow?", fr: "Tu fais quoi demain ?" }
    ] },
  { id: 19, ar: "وِيش حَصَل؟", tr: "wīsh ḥaṣal?", en: "What happened?", fr: "Qu'est-ce qui s'est passé ?",
    ex: [
      { ar: "[وِيش حَصَل]؟ لَيْش تْأَخَّرْت؟", en: "What happened? Why were you late?", fr: "Qu'est-ce qui s'est passé ? Pourquoi t'es en retard ?" },
      { ar: "[وِيش حَصَل] فِي البَيْت؟", en: "What happened at home?", fr: "Qu'est-ce qui s'est passé à la maison ?" },
      { ar: "وَجْهَك مِتْغَيِّر، [وِيش حَصَل]؟", en: "You look upset, what happened?", fr: "T'as une drôle de tête, qu'est-ce qui s'est passé ?" }
    ] },
  { id: 20, ar: "مَا عَلَيْه", tr: "mā ʿalayh", en: "Never mind / It's OK", fr: "C'est pas grave",
    ex: [
      { ar: "[مَا عَلَيْه]، مَرَّه ثَانْيَه", en: "Never mind, next time", fr: "C'est pas grave, la prochaine fois" },
      { ar: "[مَا عَلَيْه] يَا خُوي، مَا صَار شِي", en: "It's OK bro, nothing happened", fr: "C'est rien frère, il ne s'est rien passé" },
      { ar: "كَسَرْت الكَاس؟ [مَا عَلَيْه]", en: "You broke the glass? Never mind", fr: "Tu as cassé le verre ? C'est pas grave" }
    ] },
  { id: 21, ar: "سَامِحْنِي", tr: "sāmiḥnī", en: "Sorry / Forgive me", fr: "Pardonne-moi / Désolé",
    ex: [
      { ar: "[سَامِحْنِي]، مَا قَصَدْت", en: "Sorry, I didn't mean it", fr: "Pardon, je ne l'ai pas fait exprès" },
      { ar: "[سَامِحْنِي] عَلَى التَّأْخِير", en: "Sorry for being late", fr: "Désolé pour le retard" },
      { ar: "[سَامِحْنِي] يَا أُمِّي", en: "Forgive me, mom", fr: "Pardonne-moi, maman" }
    ] }
];
