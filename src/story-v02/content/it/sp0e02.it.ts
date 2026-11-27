// src/story-v02/content/it/sp0e02.it.ts
// Speciale Natalizio: "Fischio d'inizio nella luce di Natale"

import type { Reaction } from '../../../common/types';
import { STORY_CHARACTERS as ch } from '../../../content/characters';
import type { StoryEpisodeV02 } from '../../types/storyTypes';
import {
  m, img, sysImg, typing, divider, bonusLink,
  privateChat, classChat, amyChat,
  GR, OR, AR, MIT, AF, CH,
  rc, inp, opt,
  S, C,
} from '../storyBuilder';

const R = (emoji: string, type?: string): Reaction => ({ emoji, type });

const B = (n: string) => `/media/story/episodes/sp0e02/${n}`;

// ─────────────────────────────────────────────────────────────────────────────
// CAPITOLO 1 — Un pallone piuttosto vecchio
// ─────────────────────────────────────────────────────────────────────────────

const c01 = C('sp0e02c01', 0, 'Amic 1', 'Un pallone piuttosto vecchio', [

  S('sp0e02c01_klassenchat_start', [
    classChat('Classe 7b'),
    divider('Venerdì, 27 novembre'),
    sysImg(B('sp0e02c01_0-512.webp'), ''),
    m(ch.markus, 'Ho parato l\'ultimo rigore nella partita di prova. Eppure domenica devo ancora sedermi in panchina. Ma dai!', '18:42'),
    m(ch.dominik, 'Ti sei guadagnato il posto fisso. Primo a sinistra, vicino alla borraccia.', '18:42', { reactions: [R('😂')] }),
    m(ch.markus, '😂', '18:43'),
    m(ch.tom, 'Vieni lo stesso a giocare stasera?', '18:43'),
    m(ch.markus, 'Oggi no. Online almeno mi vogliono in porta.', '18:44'),
    m(ch.finn, 'con chi giochi?', '18:44'),
    m(ch.markus, 'Con Falke. Lui attacca, io in porta. Siamo davvero forti insieme.', '18:45'),
    m(ch.chioma, 'Prima che vi eclissiate a giocare: avete già le vostre storie di Natale per il giornalino scolastico?', '18:45'),
    m(ch.emma, 'Ti ho già mandato la mia: mia nonna da piccola ha mangiato la sua letterina a Babbo Natale. 🤔', '18:46', { reactions: [R('🤢')] }),
    m(ch.emma, 'Solo perché suo fratellino la voleva leggere. 😭', '18:46'),
    m(ch.chioma, 'Esatto, è questo tipo di cose! Il prof Alvarenz ha detto: chiedete ai nonni o ad altre persone anziane com\'era il Natale per loro.', '18:47'),
    m(ch.dominik, 'Da mio nonno? In bianco e nero!', '18:47'),
    m(ch.lisa, 'Il mio mi ripete solo quanto siamo fortunati oggigiorno. 😳', '18:48'),
  ]),

  S('sp0e02c01_privat_opa', [
    privateChat('Markus', 'Nonno'),
    m(ch.markus, 'Nonno, ho una domanda per la scuola. Cosa facevate voi a Natale una volta? Qualcosa di bello, nel periodo dell\'Avvento.', '18:54'),
    m(ch.opa, 'Hm… La seconda domenica d\'Avvento organizzavamo sempre una partita di calcio. Aspetta, cerco subito qualcosa.', '18:55'),
    m(ch.markus, 'Ma fai presto. Il mio gioco sta scaricando un aggiornamento, ancora 11 minuti. Poi devo assolutamente ricominciare.', '18:55'),
    m(ch.opa, 'Va bene, va bene. L\'ho già trovato.', '18:56'),
    m(ch.opa, 'Guarda qui. Dietro la chiesa. Il nostro calcio di Natale.', '18:56'),
    img(ch.opa, B('sp0e02c01_1-512.webp'), '18:56'),
    m(ch.markus, 'Con QUEL pallone? 😂', '18:57'),
    m(ch.opa, 'Ne avevamo solo uno. Ma non ci importava.', '18:57'),
    m(ch.markus, 'Chi sei tu nella foto?', '18:58'),
    m(ch.opa, 'L\'eccellente portiere sulla destra.', '18:58'),
    m(ch.markus, 'Il mio desiderio di Natale è un posto fisso da titolare nella prima squadra. In porta. Non in panchina.', '18:59'),
    m(ch.opa, 'Anch\'io te lo auguro, ragazzo mio. Ormai pari palloni davanti ai quali io mi sarei cautamente abbassato.', '18:59'),
    m(ch.opa, 'Mia sorella giocava da noi in attacco. Era brava. Solo che nessun altro la voleva nella sua squadra.', '19:00'),
    m(ch.markus, 'Perché?', '19:00'),
    m(ch.opa, 'Perché gli altri pensavano che le ragazze non potessero farcela. Purtroppo era così spesso in quei tempi. Ma non al calcio di Natale. Lì poteva giocare chiunque.', '19:01'),
    m(ch.markus, 'Anche quelli che non sapevano fare niente?', '19:01'),
    m(ch.opa, 'Certo!', '19:01'),
    m(ch.markus, 'Non era un casino?', '19:02'),
    m(ch.opa, 'Lo era. Una volta il vicino di casa si è messo in porta con cappello e borsa. Voleva solo guardare un attimo.', '19:02'),
    m(ch.markus, 'Avete vinto lo stesso?', '19:03'),
    m(ch.opa, 'Non me lo ricordo più. So solo che poi è rimasto, perché era così divertente.', '19:03'),
    m(ch.opa, 'Ho ancora il pallone. Nell\'armadio. Insieme a tutti i ricordi che tua nonna voleva buttare da un pezzo. Ho fatto ordine lì dentro di recente.', '19:04'),
    m(ch.markus, 'Possiamo rifarlo?', '19:04'),
    m(ch.opa, 'Cosa? Mettere in ordine l\'armadio?', '19:04'),
    m(ch.markus, 'Il calcio a Natale. Tutti insieme.', '19:05'),
  ]),

  S('sp0e02c01_switch_amy', [
    amyChat(),
  ]),

  OR('sp0e02c01_reflection_spiel',
    'Per te cosa rende davvero bello un gioco — che sia online o all\'aperto?',
    {
      topics: ['reflect-understand'],
      category: 'PERSPECTIVE',
      bypassAi: true,
      fixedAmyReply: 'Grazie per averlo condiviso. A volte, mentre si gioca, ci si accorge quasi per caso di ciò che conta davvero.',
    },
  ),

  AR('sp0e02c01_amy_reaction_spiel', 'sp0e02c01_reflection_spiel'),
]);

// ─────────────────────────────────────────────────────────────────────────────
// CAPITOLO 2 — L'idea
// ─────────────────────────────────────────────────────────────────────────────

const c02 = C('sp0e02c02', 1, 'Amic 2', 'L\'idea', [

  S('sp0e02c02_klassenchat_idee', [
    classChat('Classe 7b'),
    m(ch.markus, 'Ehi ragazzi, ho un\'idea diversa per Natale, come articolo per il giornalino: non scriviamo solo del passato. Lo rifacciamo davvero. Che ne dite di una partita di calcio di Natale sul grande campo dietro la chiesa? 🎄 ⚽', '19:02'),
    m(ch.chioma, 'E chi può partecipare?', '19:03'),
    m(ch.markus, 'Tutti. Anche i più piccoli, i genitori, i nonni.', '19:03'),
    m(ch.tom, 'Forte. Ci sono.', '19:03'),
    m(ch.lukas, 'Anch\'io. Cioè come spettatore. Io non gioco in una squadra.', '19:04'),
    m(ch.markus, 'Non importa. Al calcio di Natale possono giocare tutti.', '19:04'),
    m(ch.lisa, 'Sul serio? Allora vengo anch\'io.', '19:04'),
    m(ch.dominik, 'Markus gioca contro i pensionati? Allora stavolta forse ce la fa.', '19:05'),
    m(ch.markus, 'Sì, ah ah.', '19:05'),
    m(ch.chioma, '@Dominik: Possiamo forse invitare le persone senza già prenderle in giro?', '19:05'),
    m(ch.dominik, 'La polizia della fairness in servizio. 🫤', '19:06'),
    m(ch.markus, 'Scrivetemi chi vuole partecipare.', '19:06', { reactions: [R('👍')] }),
  ]),

  S('sp0e02c02_privat_user_switch', [
    privateChat('Markus', 'Tu'),
    m(ch.markus, 'Ci sei anche tu, vero? Puoi giocare, fare il tifo o aiutare con il vin brulè. Cosa ti va?'),
  ]),

  inp('sp0e02c02_input_bock', 'stories:sp0e02.c02.input.bock', {
    topics: ['talk-act'],
    promptSpeakerId: 'markus',
  }),

  S('sp0e02c02_privat_opa_samstag', [
    privateChat('Markus', 'Nonno'),
    divider('Sabato, 28 novembre'),
    m(ch.markus, 'Nonno 🥳', '10:20'),
    m(ch.opa, 'Cosa c\'è?', '10:20'),
    m(ch.markus, 'La mamma ha avuto il permesso. Per usare il campo dietro la chiesa per la partita di Natale. Seconda domenica d\'Avvento.', '10:21'),
    m(ch.opa, 'Allora cancello l\'appuntamento con il divano.', '10:21'),
    m(ch.markus, 'L\'appuntamento è alle 14. Puoi venire prima? Voglio sapere tutto del passato, anche i tuoi trucchi da portiere.', '10:22'),
    m(ch.opa, 'Puoi contare su di me.', '10:22'),
    m(ch.opa, 'E il vecchio pallone puoi venire a prenderlo. Lo gonfio subito.', '10:23'),
    m(ch.markus, 'Per giocare usiamo meglio uno nuovo.', '10:23'),
    m(ch.opa, 'Ragionevole.', '10:23'),
    m(ch.markus, 'Porta anche i tuoi guanti. Nel caso ti faccia entrare in campo.', '10:24'),
    m(ch.opa, 'Allora è meglio che incominci subito ad allenarmi.', '10:24'),
    sysImg(B('sp0e02c02_1-512.webp')),
  ]),

  S('sp0e02c02_privat_falke_konflikt', [
    privateChat('Markus', 'Falke27'),
    m(ch.falke27, 'È stato annunciato il Torneo Invernale! I nostri punti della settimana prossima contano. Il giorno di San Nicola possiamo qualificarci per la finale.', '15:43'),
    m(ch.falke27, 'Chi avrà abbastanza punti potrà giocare nel turno finale.', '15:43'),
    m(ch.markus, 'Quella coppa la prendiamo noi! 🔥', '15:44'),
    m(ch.falke27, 'Mia mamma non era entusiasta che giocassi domenica d\'Avvento. Ma il nostro team viene prima. 💪', '15:44'),
    m(ch.markus, 'Domenica? La seconda domenica d\'Avvento?', '15:45'),
    m(ch.falke27, 'Sì. Non siamo mai stati così vicini. Con te in porta ce la facciamo!', '15:45'),
  ]),

  S('sp0e02c02_switch_amy_falke', [
    amyChat(),
  ]),

  GR('sp0e02c02_reflection_falke',
    'Falke scrive: "Il nostro team viene prima!" Ma il nonno si è già entusiasmato per la partita di Natale. Immagina di essere Markus e che entrambe le cose ti stiano a cuore: cosa risponderesti adesso a Falke?',
    [
      rc('a', '"Quando giochiamo esattamente? Domenica ho anche la partita di Natale con il nonno."',
        'Chiedere prima è una buona idea. Forse si può trovare un modo per fare entrambe le cose. Se conosci gli orari, puoi decidere meglio.',
      ),
      rc('b', '"Voglio giocare. Ma per la partita di Natale non ci sono. Possiamo pianificarlo insieme in anticipo?"',
        'Vuoi giocare e dici comunque chiaramente quando non ci sei. È una buona idea, perché così il tuo team può pianificare con te.',
      ),
      rc('c', '"Per la partita di Natale ho già detto di sì. Se le due cose si sovrappongono, questa volta avete bisogno di qualcun altro."',
        'Mantieni la tua promessa per la partita di Natale. È giusto che tu avvisi in tempo, così il tuo team può cercare un sostituto.',
      ),
      rc('d', '"Scriverei qualcos\'altro: …"',
        'Tu sai meglio di chiunque altro cosa è importante per te. Rileggi sempre il tuo messaggio prima di inviarlo: sei gentile? Capisce Falke che hai già un impegno? Sa quando puoi giocare?',
      ),
    ],
    { topics: ['talk-act', 'reflect-understand'] },
  ),

  AR('sp0e02c02_amy_reaction_falke', 'sp0e02c02_reflection_falke'),

  S('sp0e02c02_amy_tipp_falke', [
    m(ch.amy, 'Chiediti: cosa voglio io e cosa ho già promesso? Chiarisci gli orari e dì sempre in anticipo al tuo team quando puoi esserci. Puoi fissare un limite, anche se gli altri vorrebbero giocare più a lungo con te.'),
  ]),

  S('sp0e02c02_klassenchat_montag', [
    classChat('Classe 7b'),
    divider('Lunedì, 30 novembre'),
    m(ch.markus, 'La partita di Natale è confermata! Domenica dalle 14 alle 16 dietro la chiesa. I genitori si occupano di würstel e bevande.', '16:05', { reactions: [R('👍')] }),
    m(ch.tom, 'Posso comporre io le squadre.', '16:05', { reactions: [R('🙏')] }),
    m(ch.markus, 'Sarebbe fantastico.', '16:06'),
    m(ch.tom, 'Allora mandami dopo un elenco con i nomi di quelli che ti hanno già detto di sì.', '16:06'),
    m(ch.markus, 'Certo, lo faccio.', '16:07'),
    m(ch.tom, 'Per favore entro le 18:30, dopo non posso più.', '16:07'),
    m(ch.markus, '👍', '16:07'),
    m(ch.chioma, 'Per il giornalino mi servono ancora foto di una volta. Se qualcuno ne ha una: chiedete prima se potete condividerla.', '16:08'),
    m(ch.markus, 'Il mio nonno parlerà volentieri dei primi calci di Natale per il giornale. Ma la vecchia foto rimane privata.', '16:08'),
    m(ch.dominik, 'La vecchia palla sgonfia la voglio vedere. 😂', '16:09'),
    m(ch.markus, 'Non l\'ho ancora presa.', '16:09', { reactions: [R('🙄')] }),
    m(ch.dominik, 'Con un coso di cuoio così pesante non vuole giocare nessuno.', '16:10'),
    m(ch.lisa, 'Oggi siamo davvero fortunati. 🤔', '16:10'),
    m(ch.emma, 'Perché? Va forte, è tutto vintage. ❤️', '16:10'),
  ]),

  S('sp0e02c02_privat_falke_abend', [
    privateChat('Markus', 'Falke27'),
    m(ch.markus, 'Un round. Dopo devo ancora preparare qualcosa per domenica.', '16:38'),
    m(ch.falke27, 'Ok.', '16:39'),
    m(ch.markus, 'Giuro, oggi non ne faccio passare nemmeno uno.', '16:39', { reactions: [R('💪')] }),
  ]),

  S('sp0e02c02_privat_falke_sieg', [
    m(ch.falke27, 'Tre parate!! Sei un muro.', '17:53'),
    m(ch.falke27, 'Ancora una vittoria e siamo al prossimo livello.', '17:53'),
    m(ch.markus, 'Ok. Ma poi è davvero finita.', '17:54'),
  ]),
]);

// ─────────────────────────────────────────────────────────────────────────────
// CAPITOLO 3 — Subito dopo questa partita
// ─────────────────────────────────────────────────────────────────────────────

const c03 = C('sp0e02c03', 2, 'Amic 3', 'Subito dopo questa partita', [

  S('sp0e02c03_klassenchat_namen', [
    classChat('Classe 7b'),
    m(ch.tom, 'Mi dovevi mandare i nomi dei partecipanti, no?', '18:39'),
    m(ch.markus, 'I nomi?', '18:39'),
    m(ch.tom, 'La partita di Natale 🙄', '18:40'),
    m(ch.markus, 'Accidenti. Me ne sono dimenticato.', '18:40'),
    m(ch.tom, 'Allora domani. Ma davvero.', '18:40'),
    m(ch.markus, 'Lo faccio.', '18:41'),
  ]),

  S('sp0e02c03_privat_opa_dienstag', [
    privateChat('Markus', 'Nonno'),
    divider('Martedì, 1 dicembre'),
    m(ch.opa, 'Quando vieni a prendere il pallone? Ha già perso aria di nuovo. Gonfiarlo è diventato il mio allenamento quotidiano.', '18:34'),
    m(ch.markus, 'Domani lo prendo. Oggi c\'era allenamento.', '18:35'),
  ]),

  S('sp0e02c03_privat_tom_training', [
    privateChat('Markus', 'Tom'),
    m(ch.tom, 'Dov\'eri con la testa oggi all\'allenamento?', '19:06'),
    m(ch.markus, 'Eh? Ero in porta.', '19:07'),
    m(ch.tom, 'Ma con la testa eri altrove. Dopo ogni tiro guardavi l\'orologio.', '19:07'),
    sysImg(B('sp0e02c03_1-512.webp'), ''),
    m(ch.markus, 'Per niente.', '19:08'),
    m(ch.tom, 'Certo. Avevi appuntamento con Falke?', '19:08'),
    m(ch.markus, 'Sì. Non volevo fare tardi.', '19:08'),
    m(ch.tom, 'E i nomi mi mancano ancora.', '19:09'),
    m(ch.markus, 'Domani. Giuro.', '19:09'),
  ]),

  S('sp0e02c03_privat_falke_mittwoch', [
    privateChat('Markus', 'Falke27'),
    divider('Mercoledì, 2 dicembre'),
    m(ch.markus, 'Avrei dovuto parare quello.', '16:51'),
    m(ch.falke27, 'Era difficile. Non fa niente. Finiamo per oggi?', '16:52'),
    m(ch.markus, 'Non con una partita così. Ancora una. Voglio rimediare.', '16:52'),
    m(ch.falke27, 'Ok. Per me una ci sta ancora.', '16:52'),
  ]),

  S('sp0e02c03_privat_opa_mittwoch', [
    privateChat('Markus', 'Nonno'),
    m(ch.opa, 'Volevi venire oggi. È successo qualcosa?', '18:18'),
    m(ch.markus, 'Scusa. È un po\' tanto in questo momento. Domani?', '18:19'),
    m(ch.opa, 'Allora domani.', '18:19'),
    m(ch.markus, 'Il pallone non scappa mica.', '18:20'),
    m(ch.opa, 'No. Per questo è troppo sgonfio.', '18:20'),
  ]),

  S('sp0e02c03_klassenchat_donnerstag', [
    classChat('Classe 7b'),
    divider('Giovedì, 3 dicembre'),
    m(ch.tom, 'Markus, quante pettorine ci servono? Il papà può portarne dal club.', '16:08'),
    m(ch.markus, 'Palla sinistra libera. Rasoterra al centro.', '16:08'),
    m(ch.lisa, 'La mia pettorina non ha nessun centro. Cosa?', '16:09'),
    m(ch.markus, 'Messaggio sbagliato. 😂 Scusa.', '16:09'),
    m(ch.tom, 'Quante? 🙄', '16:10'),
    m(ch.markus, 'Devo ancora contare. Subito dopo la partita.', '16:10'),
    m(ch.chioma, 'E quando è? Altrimenti il papà di Tom non sa fino a quando aspettare.', '16:10'),
    m(ch.markus, 'Stai calma, Chioma. Non sono l\'unico qui che sa contare.', '16:11'),
    m(ch.chioma, 'Ma l\'unico che ha i nomi dei partecipanti.', '16:11'),
    m(ch.tom, 'Esatto, mi servono ancora quelli.', '16:11'),
  ]),

  S('sp0e02c03_switch_amy_raten', [
    amyChat(),
  ]),

  OR('sp0e02c03_reflection_markus_raten',
    'Cosa consiglieresti a Markus?',
    {
      topics: ['reflect-understand'],
      category: 'ACTION',
      bypassAi: true,
      placeholderKey: 'stories:sp0e02.c03.reflection.markusRatenPlaceholder',
      fixedAmyReply: 'A volte bisogna scegliere. Perché se si vuole fare troppe cose insieme, alla fine non c\'è abbastanza tempo per nessuna. E allora non è più nemmeno divertente.',
      fixedAmyReplyVague: 'Hai forse ancora un tuo pensiero? Scrivi ciò che ti viene in mente per primo.',
    },
  ),

  AR('sp0e02c03_amy_reaction_markus_raten', 'sp0e02c03_reflection_markus_raten'),

  S('sp0e02c03_privat_carlos_stumm', [
    privateChat('Markus', 'Carlos'),
    m(ch.markus, 'Come faccio a disattivare le notifiche continue sul telefono?', '19:15'),
    m(ch.carlos, 'Quali vuoi disattivare? Tutte o alcune?', '19:16'),
    m(ch.markus, 'Continuamente la chat di classe e tutte le iscrizioni per la partita di Natale. Mi dà fastidio.', '19:16'),
    m(ch.carlos, 'Puoi [[gruppen-stummschalten]]. È molto utile.', '19:17'),
    sysImg(B('Carlos_Gruppe_stummschalten-512.webp')),
    m(ch.carlos, 'Ma le iscrizioni dovrai leggerle comunque prima o poi.', '19:17'),
    m(ch.markus, 'Grazie. Sì sì, lo so.', '19:18'),
    m(ch.carlos, 'Però penso che dovresti dare un\'occhiata al mio articolo.', '19:18'),
    bonusLink('tip-carlos-game-tricks', 'Carlos controlla: I trucchi dei giochi online', '/newspaper/tip-carlos-game-tricks', 'Apri articolo →'),
    m(ch.markus, 'Era già sul giornalino l\'altro giorno. Conosco il titolo.', '19:19'),
    m(ch.carlos, 'Non l\'hai letto?', '19:19'),
    m(ch.markus, 'Non ancora. Lo leggo dopo.', '19:20'),
    m(ch.carlos, 'Spengo il telefono adesso. Ma un\'ultima cosa...', '19:20'),
    m(ch.markus, 'Stai diventando come Chioma!', '19:21'),
    m(ch.carlos, 'Puoi controllare se si può disattivare l\'[[automatischer-rundenstart]]. Dipende dal gioco. Così non si avvia automaticamente la partita successiva.', '19:21'),
    m(ch.markus, 'Lo guardo domani.', '19:22'),
    m(ch.carlos, 'La tua data preferita.', '19:22'),
  ]),

  S('sp0e02c03_privat_tom_aerger', [
    privateChat('Markus', 'Tom'),
    m(ch.tom, 'Volevamo organizzare insieme la partita di Natale. 😒', '20:03'),
    m(ch.markus, 'Lo so. Scusa.', '20:04'),
    m(ch.markus, 'È una rottura che il torneo online con Falke debba capitare proprio adesso.', '20:04'),
    m(ch.tom, 'C\'è ancora tanto da fare e tu non sei mai raggiungibile.', '20:05'),
    m(ch.markus, 'Hai ragione. Oggi mi sono pure irritato quando il nonno mi ha scritto.', '20:05'),
    m(ch.tom, 'E allora?', '20:05'),
    m(ch.markus, 'Ho detto che dovevo fare i compiti.', '20:06'),
    m(ch.tom, 'Cos\'ha di così importante quella coppa?', '20:06'),
    m(ch.markus, 'Beh... Falke non dice mai "inizi in panchina". Lui dice: "Senza di te siamo perduti."', '20:07'),
    m(ch.tom, 'Ormai lo dico anch\'io per la nostra lista dei partecipanti.', '20:07'),
    m(ch.markus, 'Sì, ma è diverso.', '20:07'),
    m(ch.tom, 'In questi giorni sei anche di pessimo umore. E questo nonostante tu e Falke stiate vincendo tutto. Pensaci su.', '20:08'),
    m(ch.markus, '@Tu, al mio posto faresti prima la lista o ti schiarirai prima le idee? Non so davvero cosa fare.', '20:09'),
  ]),

  S('sp0e02c03_switch_amy_nachricht', [
    amyChat(),
    m(ch.amy, 'Puoi scrivere a Markus un breve messaggio. Il suo compito non sparisce da solo, certo. Ma forse gli torna un po\' il buonumore e trova la motivazione.'),
  ]),

  inp('sp0e02c03_input_nachricht', 'stories:sp0e02.c03.input.nachricht', {
    topics: ['talk-act'],
    promptSpeakerId: 'amy',
    maxLength: 300,
  }),

  S('sp0e02c03_privat_tom_entschuldigung', [
    privateChat('Markus', 'Tom'),
    m(ch.markus, 'Ciao Tom. So che non sei più online. Ci vediamo domani dopo scuola? Mi prendo il tempo per farlo, lo prometto. Prima cerco tutto.', '22:19'),
    divider('Venerdì, 4 dicembre'),
    m(ch.tom, 'È tutto? Mi hai mandato quattro nomi. Li avevo già. E gli altri?', '16:42'),
    m(ch.markus, 'Devo cercare nelle chat.', '16:43'),
    m(ch.tom, 'Volevi farlo prima. E pensavo che ci incontrassimo davvero, non che mi mandassi solo un vocale veloce.', '16:43'),
    m(ch.markus, 'Stamattina ho dormito troppo, non ho fatto in tempo a cercarli, scusa.', '16:44'),
  ]),

  S('sp0e02c03_privat_opa_ball_kommt', [
    privateChat('Markus', 'Nonno'),
    m(ch.opa, 'Ti porto io il pallone domani. Sul tuo "domani" non possiamo più aspettare.', '18:06'),
    m(ch.markus, 'Non devi. Vengo ancora io.', '18:07'),
    m(ch.opa, 'Sono comunque in zona. Così possiamo anche sederci un po\' insieme.', '18:07'),
  ]),

  S('sp0e02c03_switch_amy_wenn_dann', [
    amyChat(),
  ]),

  MIT('sp0e02c03_item_wenn_dann',
    'Markus vuole mandare a Tom la lista dei partecipanti. Ma mentre gioca continua a pensare: "Solo un altro round." Quale piccolo trucco proveresti al suo posto per ricordarti in tempo dell\'altro compito da fare?',
    'self_regulation',
    'interrupt_impulse',
    [
      opt('a', 'Impostare un promemoria: "Quando suona la sveglia, non inizio un altro round/video. Subito dopo il round in corso mi occupo dell\'altro compito."', 1),
      opt('b', 'Fare qualcosa prima: "Se voglio giocare/guardare, prima faccio il compito che ho promesso a qualcuno."', 1),
      opt('c', 'Controllare consapevolmente ogni tanto: "Quando finisce un round/video/capitolo, guardo l\'orologio e verifico cosa ho ancora da fare."', 1),
    ],
    {
      minSelections: 1,
      maxSelections: 3,
      helperText: 'Puoi selezionare uno o più esempi.',
      topics: ['reflect-understand'],
    },
  ),

    AF('sp0e02c03_amy_feedback_wenn_dann', 'sp0e02c03_item_wenn_dann'),

  CH('sp0e02c03_challenge_wenn_dann',
    '👉 Scrivi il tuo personale "Se..., allora..." su un foglio di carta. Cosa funzionerebbe per te?',
  ),
]);

// ─────────────────────────────────────────────────────────────────────────────
// CAPITOLO 4 — Tutti aspettano Markus
// ─────────────────────────────────────────────────────────────────────────────

const c04 = C('sp0e02c04', 3, 'Amic 4', 'Tutti aspettano Markus', [

  S('sp0e02c04_privat_tom_samstag', [
    privateChat('Markus', 'Tom'),
    divider('Sabato, 5 dicembre'),
    m(ch.tom, 'Ho confrontato le iscrizioni. Lisa compare tre volte. Lea per niente. Del cugino di Finn sappiamo solo che forse viene. Domani si fischia!', '14:02'),
    m(ch.markus, 'Allora cancella Lisa due volte.', '14:03'),
    m(ch.tom, 'E Lea?', '14:03'),
    m(ch.markus, 'Non lo so. Chiedi a Lisa.', '14:03'),
    m(ch.tom, 'Lo chiedo a te. TU avevi il suo messaggio.', '14:04'),
    m(ch.markus, 'Non posso fare tutto io.', '14:04'),
    m(ch.tom, 'Tu non fai niente. Per questo ho passato tutta la mattinata di sabato sulla tua metà del lavoro.', '14:04'),
    m(ch.markus, 'Allora lasciamo perdere questa stupida partita.', '14:05'),
    m(ch.tom, 'Dici sul serio?', '14:05'),
  ]),

  S('sp0e02c04_privat_opa_ball_da', [
    m(ch.opa, 'Poco fa ero da voi con il pallone. Dev\'essere che ti ho mancato. È nell\'ingresso.', '14:09'),
    m(ch.markus, 'Sei già stato?', '14:10'),
    m(ch.opa, 'Una buona mezz\'ora fa. Tua madre ti ha chiamato. Eri probabilmente occupato.', '14:10'),
    m(ch.markus, 'Sì. Aspetta, mi faccio vivo subito.', '14:11'),
    m(ch.opa, 'A domani allora.', '14:11'),
    sysImg(B('sp0e02c04-512.webp')),
    m(ch.markus, 'Hai trovato anche i miei vecchi guanti da portiere! Che bello! 😁', '14:45'),
    m(ch.markus, 'E il pallone l\'hai gonfiato bene.', '14:45'),
    m(ch.markus, 'Nonno?', '14:46'),
    m(ch.opa, 'Sì?', '14:46'),
    m(ch.markus, 'Non ti ho mancato. Cioè sì. Ma non davvero.', '14:47'),
    m(ch.opa, 'Come mai?', '14:47'),
    m(ch.markus, 'La mamma mi ha chiamato. Volevo finire solo il round in fretta. Ma ci ha messo un po\' di più. Pensavo aspettassi ancora.', '14:48'),
    m(ch.opa, 'Ho aspettato.', '14:48'),
    m(ch.markus, 'Mi dispiace.', '14:49'),
    m(ch.opa, 'Avevo voglia di stare un po\' con te.', '14:49'),
    m(ch.markus, 'Volevo davvero vederti.', '14:49'),
    m(ch.opa, 'Ti credo. Ma quello che è arrivato a me è stato: sono qui, e tu non vieni.', '14:50'),
    m(ch.markus, 'A volte non capisco nemmeno io perché lo faccio.', '14:50'),
    m(ch.opa, 'Allora dimmi piuttosto quando sei davvero libero. Aspetto volentieri fino alle quattro. Ma non tutto il pomeriggio a "subito".', '14:51'),
    m(ch.markus, 'Possiamo rimandare l\'incontro?', '14:51'),
    m(ch.opa, 'Certo.', '14:51'),
    m(ch.opa, 'Markus?', '14:52'),
    m(ch.markus, 'Sì?', '14:52'),
    m(ch.opa, 'Adesso devi decidere.', '14:52'),
    m(ch.opa, 'Vuoi ancora giocare domani?', '14:52'),
    m(ch.markus, '…', '14:53'),
    m(ch.markus, 'Assolutamente!!', '14:53'),
  ]),

  S('sp0e02c04_klassenchat_liste', [
    classChat('Classe 7b'),
    m(ch.markus, 'Ciao ragazzi, ho fatto confusione con le iscrizioni. Colpa mia. Ho cercato di sistemare. Per favore controllate velocemente la lista che vi mando subito, se siete correttamente segnati come partecipanti.', '15:13'),
    m(ch.lisa, 'Lea chiede da stamattina se può davvero giocare. Le ho detto di sì. È giusto, no?', '15:14'),
    m(ch.dominik, 'Per la partita principale prendiamo veri giocatori. La piccola può forse calciare un po\' dopo.', '15:14'),
    m(ch.markus, 'No. Lea gioca con noi.', '15:15'),
    m(ch.dominik, 'Da quando decidi tu da solo?', '15:15'),
    m(ch.markus, 'Abbiamo invitato tutti. Anche quelli che vengono scelti per ultimi. È tutta l\'idea.', '15:15'),
    m(ch.dominik, 'Allora divertitevi all\'asilo. 😆', '15:16'),
    m(ch.markus, 'Lascia in pace Lea. Ha solo sei anni e non vede l\'ora.', '15:16'),
    m(ch.chioma, 'Possiamo fare squadrette e cambiare spesso. Così nessuno sta fermo per troppo tempo.', '15:17'),
    m(ch.tom, 'E miste. Non prima scegliere i migliori e poi distribuire il resto.', '15:17'),
    m(ch.markus, 'Sì, esatto. Facciamo così.', '15:17'),
  ]),

  S('sp0e02c04_privat_tom_liste_fertig', [
    privateChat('Markus', 'Tom'),
    m(ch.markus, 'La lista è pronta. A tutti quelli che avevano scritto "forse" ho richiesto. E il numero degli adulti l\'ho passato alla mamma.', '15:22'),
    m(ch.tom, 'Adesso va bene. Il papà porta le pettorine e due palloni.', '15:23'),
    m(ch.markus, 'Grazie per non aver mollato. Non lo dimentico.', '15:23'),
    m(ch.tom, 'Ero sul punto di farlo. 💪', '15:24'),
    m(ch.tom, 'Domani all\'una e mezza al punto d\'incontro? Montiamo insieme.', '15:24'),
    m(ch.markus, 'Sì. Ma prima gioco ancora con Falke. Ci sono le qualifiche.', '15:25'),
    m(ch.tom, 'Prima??', '15:25'),
  ]),

  S('sp0e02c04_privat_carlos_aufhoer', [
    privateChat('Markus', 'Carlos'),
    m(ch.markus, 'Domani devo finire entro l\'una e mezza. Come faccio a non dimenticarmelo di nuovo?', '15:41'),
    m(ch.carlos, 'Non pensarci solo all\'una e mezza.', '15:42'),
    m(ch.markus, 'Vedo che il tuo lessico è di cattivo umore.', '15:42'),
    m(ch.carlos, 'Cito: "Il Lessico Online di Carlos: [[aufhoerplan]]. Decidi in anticipo quando vuoi finire. Pianifica la partita così presto che si concluda in tempo. Avvisa i compagni di gioco in anticipo. Una sveglia può ricordartelo."', '15:43'),
    m(ch.markus, 'Sembra troppo semplice.', '15:43'),
    m(ch.carlos, 'Prova almeno.', '15:44'),
  ]),

  S('sp0e02c04_privat_falke_plan', [
    privateChat('Markus', 'Falke27'),
    m(ch.markus, 'Domani devo essere offline alle 13:30. Sul serio. Organizzo la partita di Natale con la mia classe.', '16:02'),
    m(ch.falke27, 'Ah, ecco perché questa settimana eri così fuori di testa.', '16:03'),
    m(ch.markus, 'Possiamo iniziare alle dodici? E l\'ultimo round partire al massimo all\'una e un quarto? Di solito durano otto minuti, così abbiamo ancora un margine.', '16:03'),
    m(ch.falke27, 'Per me va bene. Ma allora sii concentrato. 💪', '16:04'),
    m(ch.falke27, 'No aspetta. Non si può. Il turno finale è alle 2!', '16:04'),
    m(ch.markus, 'Sì. Per il turno finale ti servirà forse qualcun altro.', '16:05'),
    m(ch.falke27, 'No dai, non si può!', '16:05'),
    m(ch.markus, 'Chiedi a Ben. Sarà contentissimo.', '16:06'),
    m(ch.falke27, 'Oh no! Tu sei molto più forte! 😒', '16:06'),
    m(ch.markus, 'Complimenti da te. Me lo segno. 😁', '16:07'),
    m(ch.falke27, 'Ti importa davvero così tanto quella partita? Qualcun altro può sostituirti.', '16:07'),
    m(ch.falke27, 'Chiedi a Ben! 😂', '16:08'),
    m(ch.markus, '😂', '16:08'),
    m(ch.markus, 'Viene anche il mio nonno.', '16:08'),
  ]),

  S('sp0e02c04_privat_tom_abholung', [
    privateChat('Markus', 'Tom'),
    m(ch.markus, 'Puoi venire a prendermi a casa domani?', '16:14'),
    m(ch.tom, 'Muoio dal ridere! Hai bisogno di una scorta per il campo della chiesa? La mamma non ti lascia uscire da solo? 😂 😂', '16:14'),
    m(ch.markus, 'Sei la mia assicurazione per non perdere l\'orario.', '16:15'),
    m(ch.tom, 'Cosa ci guadagno?', '16:15'),
    m(ch.markus, 'La mia mamma sta facendo lo stollen natalizio...', '16:15'),
    m(ch.tom, 'Mi brontola già lo stomaco. Affare fatto!', '16:16'),
    m(ch.tom, 'Ma se dici ancora "subito", finisci alla griglia invece che in porta!', '16:16'),
  ]),

  S('sp0e02c04_privat_opa_morgen', [
    privateChat('Markus', 'Nonno'),
    m(ch.markus, 'Domani ci troviamo alle dieci meno dieci al campo? Vieni con la mamma?', '17:05'),
    m(ch.opa, 'Sì. E con una coperta calda.', '17:05'),
    m(ch.markus, 'Il vecchio pallone è già vicino alle mie cose.', '17:06'),
    m(ch.opa, 'Pensavo fosse troppo brutto per te?', '17:06'),
    m(ch.markus, 'Ma no. È la mascotte migliore di tutti i tempi.', '17:06'),
  ]),

  S('sp0e02c04_switch_amy_gleich', [
    amyChat(),
  ]),

  MIT('sp0e02c04_item_gleich_warten',
    'Markus dice sempre "subito" e gli altri si innervosiscono. Ti è mai capitato che qualcuno ti dica "subito" e poi aspetti a lungo? Cosa può essere difficile in questi casi? Seleziona i motivi che ti disturbano di più.',
    'perspective',
    'perspectives_recognize',
    [
      opt('a', 'Non so se devo aspettare altri due minuti o un\'ora.', 1),
      opt('b', 'Non riesco a organizzare il mio tempo perché non so quando si comincia.', 1),
      opt('c', 'Devo continuare a chiedere invece di potermi fidare di una risposta.', 1),
      opt('d', 'Mi sento poco importante quando l\'altra persona mi fa aspettare continuamente.', 1),
      opt('e', 'A un certo punto non credo più nemmeno a un nuovo "subito".', 1),
    ],
    {
      minSelections: 1,
      maxSelections: 5,
      helperText: 'Seleziona i motivi che ti disturbano di più.',
      topics: ['reflect-understand'],
    },
  ),

  AF('sp0e02c04_amy_feedback_gleich', 'sp0e02c04_item_gleich_warten'),
]);

// ─────────────────────────────────────────────────────────────────────────────
// CAPITOLO 5 — Fischio d'inizio senza Markus?
// ─────────────────────────────────────────────────────────────────────────────

const c05 = C('sp0e02c05', 4, 'Amic 5', 'Fischio d\'inizio senza Markus?', [

  S('sp0e02c05_privat_falke_sonntag', [
    privateChat('Markus', 'Falke27'),
    divider('Domenica, 6 dicembre'),
    m(ch.markus, 'Suona la sveglia. Accidenti, già adesso.', '13:14'),
    m(ch.markus, 'Ultimo round, poi devo andare.', '13:14'),
    m(ch.falke27, 'Accidenti. Ben può solo dalle due.', '13:15'),
    m(ch.markus, 'Forse il nostro punteggio è già sufficiente.', '13:15'),
    m(ch.falke27, 'Al momento sì. Ma quelli dietro di noi possono ancora recuperare.', '13:16'),
    m(ch.markus, 'Allora teniamo la porta inviolata. 💪', '13:16'),
    m(ch.falke27, 'PARATO! Come hai fatto a prenderlo?!', '13:25'),
    m(ch.falke27, 'Siamo di nuovo sopra! Un\'altra vittoria sarebbe più sicura. Ancora una?', '13:25'),
    m(ch.markus, 'Io …', '13:26'),
    m(ch.markus, 'Va bene. Ancora cinque minuti.', '13:26'),
    m(ch.falke27, 'Un round dura otto.', '13:26'),
  ]),

  S('sp0e02c05_privat_tom_abholung', [
    privateChat('Markus', 'Tom'),
    m(ch.tom, 'Arrivo subito. Hai già la giacca?', '13:27'),
    m(ch.tom, 'Tua madre mi ha aperto. Sono giù.', '13:30'),
    m(ch.markus, 'La partita è finita. Mi sto vestendo. Lo stollen è in cucina.', '13:31'),
    m(ch.tom, 'Allora hai esattamente un pezzo di DOLCE come tempo. 😋', '13:31'),
    m(ch.tom, 'Ho quasi finito tutto lo stollen. Dove sei?', '13:36'),
    m(ch.markus, 'Devo andare un attimo. Te lo spiego subito.', '13:37'),
    m(ch.markus, 'Ci troviamo al vecchio portale della chiesa.', '13:37'),
    m(ch.tom, 'Mi stai prendendo in giro? Stai di nuovo giocando. 😠', '13:37'),
    m(ch.tom, 'Sono già qui. Come l\'ultimo dei fessi. Non ne posso più delle tue scuse! Vai a giocare!', '13:44'),
    m(ch.markus, 'Aspetta. Sono quasi lì, mia prozia non è più così veloce.', '13:44'),
    m(ch.tom, 'La prozia? Mi prendi per il naso.', '13:45'),
  ]),

  S('sp0e02c05_klassenchat_anpfiff', [
    classChat('Classe 7b'),
    m(ch.lisa, 'Stiamo arrivando. Manca qualcosa?', '13:44'),
    m(ch.tom, 'Un portiere. 😠', '13:44'),
    m(ch.lisa, 'Markus?', '13:45'),
    m(ch.tom, 'Voleva andare a prendere "sua zia".', '13:45'),
    m(ch.dominik, 'Si chiama per caso Falke? 😂', '13:45'),
    m(ch.tom, 'Era già giù. Con la giacca.', '13:46'),
    m(ch.dominik, 'Tutto una copertura.', '13:46'),
    m(ch.dominik, 'Sono lì in dieci minuti. Se non c\'è, iniziamo senza di lui.', '13:47'),
    m(ch.tom, 'Se arriva in ritardo, finisce alla griglia!!', '13:47'),
  ]),

  S('sp0e02c05_privat_opa_warten', [
    privateChat('Markus', 'Nonno'),
    m(ch.opa, 'Siamo qui.', '13:48'),
    m(ch.opa, 'Markus?', '13:49'),
    m(ch.opa, 'Non ancora "subito". Per favore.', '13:50'),
  ]),

  S('sp0e02c05_klassenchat_markus_da', [
    classChat('Classe 7b'),
    m(ch.lisa, 'Siamo ancora al semaforo. Avete già iniziato?', '13:53'),
    m(ch.chioma, 'Non ancora.', '13:53'),
    m(ch.chioma, 'Markus è appena arrivato. Con sua zia.', '13:54'),
    m(ch.chioma, 'Il nonno quasi piangeva di gioia nel vederla! ❤️', '13:54'),
    m(ch.lisa, 'Quindi la zia era vera?!', '13:55'),
  ]),

  S('sp0e02c05_sysimg_ankunft', [
    sysImg(B('sp0e02c04_4a-512.webp')),
  ]),

  S('sp0e02c05_klassenchat_nachher', [
    classChat('Classe 7b'),
    m(ch.lisa, 'Che pomeriggio fantastico!', '17:08'),
    m(ch.lisa, 'Lea dorme sul divano con i suoi stivali rossi.', '17:08'),
    m(ch.finn, 'Grande impegno.', '17:09'),
    m(ch.dominik, 'Ho segnato quattro gol.', '17:09'),
    m(ch.tom, 'Lo sappiamo.', '17:09'),
    m(ch.lisa, 'Lea è così orgogliosa di aver quasi segnato. Lo racconta a tutti quelli che incontra.', '17:10'),
    m(ch.markus, 'Era davvero vicina.', '17:10'),
    m(ch.dominik, 'Avresti potuto tirare tu.', '17:10'),
    m(ch.markus, 'Lea era messa meglio.', '17:11'),
    m(ch.dominik, 'Ha sparato fuori lo stesso.', '17:11'),
    m(ch.lisa, 'Grazie Markus. Mia sorella ha detto: "Markus ha dato IL pallone A ME. Due volte!" ed era così orgogliosa. Credo che sia un po\' innamorata di te. 😻', '17:11'),
    m(ch.markus, 'Lisa, ha sei anni!', '17:12'),
    m(ch.chioma, 'Ero contenta che Jonas avesse la chitarra e suonasse la mia canzone preferita. 😊', '17:12'),
    m(ch.dominik, 'Per caso! Proprio la sua canzone preferita. Che coincidenza.', '17:13'),
    m(ch.jonas, 'Non lo sapevo.', '17:13'),
    m(ch.dominik, 'Non lo sapeva. 😂', '17:13'),
    m(ch.jonas, '🙄', '17:14'),
  ]),

  S('sp0e02c05_klassenchat_artikel', [
    m(ch.chioma, 'Il mio articolo per il giornalino è pronto. ⚽🎄', '18:10'),
    bonusLink('anstoss-weihnachtskick', 'Giornalino 7b – Un vecchio pallone unisce tutti', '/newspaper/anstoss-weihnachtskick', 'Apri articolo →'),
  ]),

  S('sp0e02c05_switch_amy_vertrauen', [
    amyChat(),
  ]),

  MIT('sp0e02c05_item_tom_vertrauen',
    'Questa volta Markus scrive la verità. Ma dopo tutte quelle attese, Tom non si fida quasi più di lui. Immagina di essere Tom: cosa ti servirebbe per poterti fidare di nuovo di Markus? Scegli due cose che per te sarebbero particolarmente importanti.',
    'responsibility',
    'take_responsibility',
    [
      opt('a', 'Che rispetti davvero i prossimi orari concordati.', 1),
      opt('b', 'Che avvisi in anticipo quando qualcosa cambia.', 1),
      opt('c', 'Che ammetta cosa è andato storto senza cercare continuamente nuove scuse.', 1),
      opt('d', 'Che mi ascolti e prenda sul serio il motivo per cui sono arrabbiato.', 1),
    ],
    {
      minSelections: 1,
      maxSelections: 2,
      helperText: 'Scegli due cose che per te sarebbero particolarmente importanti.',
      topics: ['reflect-understand', 'talk-act'],
    },
  ),

  AF('sp0e02c05_amy_feedback_vertrauen', 'sp0e02c05_item_tom_vertrauen'),

  S('sp0e02c05_amy_tipp_vertrauen', [
    m(ch.amy, 'Consiglio di Amy: Tutte le risposte sono possibili. Se vuoi riconquistare la fiducia di qualcuno: fai una piccola promessa che riesci davvero a mantenere. Che funzioni conta più di un grande "Promesso!".'),
  ]),

  S('sp0e02c05_privat_falke_naechste', [
    privateChat('Markus', 'Falke27'),
    m(ch.falke27, 'Ben chiede se lo rifate.', '19:02'),
    m(ch.markus, 'Certo! Il prossimo Natale.', '19:03'),
    m(ch.falke27, 'Lui intende la settimana prossima 😂', '19:03'),
    m(ch.markus, 'Bello che siate venuti.', '19:03'),
    m(ch.falke27, 'Meglio che arrabbiarsi per il turno finale.', '19:04'),
    m(ch.falke27, 'Domani alle sei di nuovo online?', '19:04'),
    m(ch.markus, 'Certo. Posso fare 30 minuti.', '19:04'),
    m(ch.falke27, 'Ok. Viene anche Ben, vuole giocare davanti stavolta.', '19:05'),
  ]),

  S('sp0e02c05_privat_opa_abschluss', [
    privateChat('Markus', 'Nonno'),
    m(ch.markus, 'È stato divertente. Molto meglio che stare sempre in panchina.', '19:16'),
    m(ch.opa, 'Oggi però ci sei stato seduto.', '19:17'),
    m(ch.markus, '?', '19:17'),
    m(ch.opa, 'Accanto a me e alla zia Hanne.', '19:17'),
    m(ch.markus, '😂 Ah sì! Con voi mi siedo volentieri in panchina.', '19:18'),
    sysImg(B('sp0e02c04_4b-512.webp')),
    m(ch.markus, 'A proposito: l\'allenatore ha guardato. Ha elogiato il mio gioco di squadra. 😊 Dice che è questo che fa una squadra e vuole farmi giocare di più d\'ora in poi.', '19:18'),
    m(ch.opa, 'Ne sono felice per te.', '19:19'),
    m(ch.opa, 'Hai dimenticato i guanti. Li ho messi in tasca. Sono da me.', '19:19'),
    m(ch.markus, 'Li prendo domani. Alle quattro?', '19:20'),
    m(ch.opa, 'Le quattro va bene.', '19:20'),
    m(ch.markus, 'E poi mi racconti della tua partita migliore.', '19:20'),
    m(ch.opa, 'È stata oggi.', '19:21'),
  ]),
]);

// ─────────────────────────────────────────────────────────────────────────────
// EPISODIO
// ─────────────────────────────────────────────────────────────────────────────

const sp0e02It: StoryEpisodeV02 = {
  id: 'sp0e02',
  seasonId: 'sp',
  episodeId: 'sp0e02',
  courseId: 'sp0e02',
  chapters: [c01, c02, c03, c04, c05],
};

export default sp0e02It;
