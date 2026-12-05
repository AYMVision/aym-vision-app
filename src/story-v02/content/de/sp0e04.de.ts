// src/story-v02/content/de/sp0e04.de.ts
// Weihnachts-Spezial: "Weihnachten kann man nicht planen"

import type { Reaction } from '../../../common/types';
import { STORY_CHARACTERS as ch } from '../../../content/characters';
import type { StoryEpisodeV02 } from '../../types/storyTypes';
import {
  m, img, sysImg, typing, divider, bonusLink, amyTip,
  privateChat, classChat, amyChat,
  OR, AR, IT, AF, CH,
  optSegs, opt,
  S, C,
} from '../storyBuilder';

const R = (emoji: string, type?: string): Reaction => ({ emoji, type });

const B = (n: string) => `/media/story/episodes/sp0e04/${n}`;

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 1 — Zwei Stühle zu wenig
// ─────────────────────────────────────────────────────────────────────────────

const c01 = C('sp0e04c01', 0, 'Amic 1', 'Zwei Stühle zu wenig', [

  S('sp0e04c01_klassenchat_stuehle', [
    classChat('Klasse 7b'),
    divider('Montag · 07:48 Uhr'),
    m(ch.chioma, 'Es fehlen noch zwei.'),
    m(ch.finn, 'zwei was?'),
    m(ch.dominik, 'Gehirnzellen? Davon fehlen dir doch mehr. 😂'),
    m(ch.chioma, '🤨 Es fehlen zwei Stühle. Frau Schubert meint, wir brauchen 40 für unsere Weihnachtsfeier. Wir haben nur 38.'),
    m(ch.finn, 'dann müssen halt zwei stehen'),
    m(ch.mia, 'Weihnachten im Stehen?'),
    m(ch.chioma, 'Carlos und Dominik suchen grad im Keller. Kann jemand im Nebenraum nachsehen?'),
    m(ch.carlos, 'Im Keller sind keine. Nur alles voller Spinnweben.'),
    m(ch.lisa, 'Sind es wirklich nur 38? Habt ihr auch richtig gezählt?'),
    m(ch.dominik, 'Nein, Lisa. Wir haben gewürfelt.'),
    m(ch.lisa, 'Ich frag ja nur.'),
    m(ch.finn, 'bei uns zuhause fehlen nie stühle'),
    m(ch.finn, 'sind immer zu viele. kommt ja eh niemand mal zu besuch'),
    m(ch.dominik, 'Ich wein gleich. 😭'),
    m(ch.chioma, 'wieso eigentlich ausgerechnet 40?'),
    m(ch.chioma, 'Naja, Frau Schubert rechnet damit, dass viele Schüler ihre Eltern oder Großeltern mitbringen.'),
    m(ch.finn, 'verstehe'),
  ]),

  S('sp0e04c01_klassenchat_aufbau', [
    classChat('Klasse 7b'),
    divider('13:18 Uhr'),
    img(ch.yasmin, B('christmas_01-512.webp'), '13:18'),
    m(ch.dominik, 'Ich bin wieder der einzige der hilft. Wie immer.'),
    m(ch.chioma, 'Ausgerechnet du! 😂'),
    m(ch.carlos, 'Und die Girlande hängt schief.'),
    m(ch.dominik, 'Das ist volle Absicht: Dynamik!'),
    m(ch.lisa, 'Das Foto ist toll. Das kommt in den Schulfeed! 😍'),
    m(ch.finn, 'bloß nicht!'),
    m(ch.lisa, 'Ist ja gut. Dann poste ich es halt nicht.'),
  ]),

  S('sp0e04c01_privat_mia_finn_tom', [
    privateChat('Mia', 'Finn', 'Tom'),
    divider('14:06 Uhr'),
    m(ch.mia, 'Skatepark nachher? Ich bin um halb vier da.', '14:06'),
    m(ch.tom, 'Bin dabei. Hab endlich neue Rollen.', '14:06'),
    m(ch.finn, 'weiß nicht', '14:06'),
    m(ch.tom, 'Schon wieder zocken?', '14:07'),
    m(ch.finn, 'vielleicht', '14:07'),
    m(ch.mia, 'Ist was?', '14:07'),
    m(ch.finn, 'hm', '14:08'),
    m(ch.finn, 'alle reden nur noch über weihnachten', '14:08'),
    m(ch.tom, 'Ja, schrecklich! Kekse. Ferien. Geschenke. Unzumutbar.', '14:08'),
    m(ch.finn, 'schön für dich', '14:09'),
  ]),

  S('sp0e04c01_privat_mia_finn_1', [
    privateChat('Mia', 'Finn'),
    divider('14:12 Uhr'),
    m(ch.mia, 'Bist du schlecht drauf wegen der Stühle heute Morgen?', '14:12'),
    m(ch.finn, 'vergiss es', '14:12'),
    m(ch.mia, 'Ok. Musst ja nichts erzählen.', '14:13'),
    typing('Finn tippt.'),
    typing('Finn löscht.'),
    m(ch.mia, 'Bis später vielleicht.', '14:14'),
    m(ch.finn, 'warte', '14:14'),
    m(ch.mia, 'Klar.', '14:14'),
    m(ch.finn, 'es ist nur, dass', '14:15'),
    m(ch.finn, 'oma und opa kommen nicht', '14:15'),
    m(ch.finn, 'mama und ich sind dann ganz allein', '14:15'),
    m(ch.finn, 'egal. ich hatte mich nur so auf sie gefreut', '14:15'),
    m(ch.mia, 'Warum kommen sie nicht?', '14:16'),
    m(ch.finn, 'sie fahren die lange strecke nicht mehr so gern', '14:16'),
    m(ch.finn, 'mama arbeitet vor weihnachten dauernd', '14:16'),
    m(ch.mia, 'Wir können ja häufiger mal Skaten gehen.', '14:17'),
    m(ch.finn, 'klar', '14:17'),
    m(ch.mia, 'Tut mir Leid, dass deine Großeltern nicht kommen.', '14:17'),
    m(ch.finn, 'ist mir jetzt auch echt egal. dann hab ich wenigstens einen freien Stuhl für meine füße 😠', '14:18'),
    m(ch.finn, 'und ich hab wenigstens zeit fürs zocken 😠', '14:18'),
    typing('Mia tippt.'),
    m(ch.finn, 'oh mann, sorry, mia. bei dir ist es ja viel schlimmer.', '14:19'),
    m(ch.mia, 'Schon ok.', '14:19'),
    m(ch.mia, 'Wir müssen keinen Wettbewerb draus machen.', '14:19'),
    m(ch.finn, 'true. und wie machst du das?', '14:20'),
    m(ch.mia, 'Was meinst du?', '14:20'),
    m(ch.finn, 'weiß nicht… um damit klar zu kommen, mein ich', '14:20'),
    m(ch.mia, 'Seit Mama gestorben ist, stellen Papa und ich ihre rote Tasse manchmal mit auf den Tisch.', '14:21'),
    m(ch.mia, 'Manchmal lassen wir es. Beides tut weh.', '14:21'),
    m(ch.finn, 'weihnachten macht fehlende leute irgendwie größer', '14:21'),
    m(ch.mia, 'Genau das.', '14:22'),
    m(ch.finn, 'also 15:30 am skatepark?', '14:22'),
    m(ch.mia, '😊👍', '14:22'),
  ]),

  S('sp0e04c01_klassenchat_planung', [
    classChat('Klasse 7b'),
    divider('17:04 Uhr'),
    m(ch.chioma, 'Hat jetzt irgendwer die Einladungen fertig?', '17:04'),
    m(ch.chioma, 'Igor?', '17:04'),
    m(ch.igor, 'Ich kümmere mich doch um die Päckchen für die Winterhilfe!', '17:05'),
    m(ch.chioma, 'Und wer macht den Ablaufplan? Die Deko? Die Musik?', '17:05'),
    m(ch.dominik, 'Playlist steht. 48 Songs. Super coole Weihnachts-Techno-Remixe.', '17:06'),
    m(ch.mia, 'Dann müssen wir noch Gehörschutz organisieren.', '17:06'),
    m(ch.tom, 'Was ist mit Essen und Trinken?', '17:07'),
    m(ch.chioma, 'Alter, das auch noch. 🙈', '17:07'),
    m(ch.chioma, 'Leute! Donnerstag ist die Weihnachtsfeier und wir haben noch nicht mal die Einladungen! 😱', '17:08'),
  ]),

  S('sp0e04c01_klassenchat_chatgpt', [
    classChat('Klasse 7b'),
    divider('17:24 Uhr'),
    m(ch.carlos, 'Ich hab grad mal mit Frau Schubert gesprochen. Sie sagt, mit ihr zusammen dürfen uns für Einladungen und Zeitplan Hilfe von ChatGPT holen.', '17:24'),
    m(ch.aylin, 'Super!', '17:25'),
    m(ch.chioma, 'Das könnte die Rettung sein. Aber… Kennst du dich denn damit aus? Ich befürchte, wenn es um Technik geht, ist die Schubert keine große Hilfe.', '17:25'),
    m(ch.carlos, 'Claro, das ist easy, wenn man ein paar Dinge beachtet.', '17:26'),
    m(ch.carlos, 'Allerdings hat die Schubert eine Bedingung.', '17:26'),
    m(ch.dominik, 'Schon klar: keine persönlichen Daten eingeben, Quellen checken, Transparenz... lame. 🥱', '17:26'),
    m(ch.carlos, 'Das ist ja eh klar. Nein, wir müssen einen Mitmachstand aufbauen, an dem Schüler und Eltern selbst ausprobieren können, wie KI funktioniert.', '17:27'),
    m(ch.chioma, 'NOCH EIN STAND?! 😵‍💫', '17:27'),
    m(ch.carlos, 'Die Planung übernehme ich! „Unsere KI erkennt Weihnachten!"', '17:28'),
    m(ch.carlos, 'Das wird cool! Wir trainieren ein kleines Bildermodell mit Teachable Machine.', '17:28'),
    m(ch.chioma, 'Das heißt…?', '17:28'),
    m(ch.dominik, 'Das heißt, Carlos will Weihnachtskugeln fotografieren. Endlich lösen wir die großen Probleme der Menschheit.', '17:29'),
    m(ch.carlos, 'Wart´s ab.', '17:29'),
    m(ch.chioma, 'Carlos ist voll in seinem Element. Ich lass mich überraschen.', '17:30'),
    divider('10 Minuten später'),
    m(ch.carlos, 'Ein Entwurf für die Einladungen steht schonmal.', '17:40'),
    m(ch.chioma, 'Jetzt schon?! 😍', '17:40'),
    m(ch.chioma, 'Schick mal per E-Mail!', '17:40'),
    m(ch.chioma, 'Toll, das spart uns echt Arbeit.', '17:45'),
    m(ch.carlos, 'Hat 5 Minuten gedauert. Daran hätten wir den ganzen Abend gesessen.', '17:45'),
    m(ch.lukas, 'Check lieber nochmal Datum und Uhrzeit.', '17:46'),
    m(ch.carlos, 'Passt alles. Frau Schubert hat die Einladungen gerade verschickt.', '17:48'),
    m(ch.chioma, 'Mega! Was gibt es sonst noch?', '17:48'),
    m(ch.carlos, '[[ki]] schlägt Live-Musik vor.', '17:49'),
    m(ch.lisa, 'Super Idee! 😍', '17:49'),
    m(ch.jonas, 'Ich könnte bei der Weihnachtsfeier Gitarre spielen.', '17:50'),
    m(ch.chioma, 'Das wär toll!', '17:50'),
    m(ch.dominik, 'Und meine Playlist???', '17:50'),
    m(ch.mia, 'Die kannst du unserer KI zum Trainieren geben. 😂', '17:51'),
  ]),

  S('sp0e04c01_switch_amy', [
    amyChat(),
    m(ch.amy, 'Bei der 7b geht gerade alles drunter und drüber. Jetzt soll ChatGPT helfen.'),
    m(ch.amy, 'Du darfst Carlos einen Tipp geben: Was würdest du ChatGPT erledigen lassen und was sollte die Klasse selbst in die Hand nehmen?'),
  ]),

  OR('sp0e04c01_or_ki_aufgaben',
    'Was würdest du ChatGPT erledigen lassen und was sollte die Klasse selbst in die Hand nehmen?',
    {
      topics: ['reflect-understand'],
      category: 'ACTION',
      bypassAi: true,
      fixedAmyReply: 'KI kann euch Ideen und sogar erste Entwürfe liefern. Ob sie zu euren Plänen passen und wie ihr die Entwürfe anpassen wollt, entscheidet ihr selbst.',
    }
  ),

  AR('sp0e04c01_ar_ki', 'sp0e04c01_or_ki_aufgaben'),

  S('sp0e04c01_privat_carlos_user', [
    privateChat('Carlos', 'Du'),
    m(ch.carlos, 'Hast du auch Lust, ein KI-Bildermodell auszuprobieren? Dann schau doch mal hier:'),
    bonusLink('carlos-ki-selbst-trainieren', 'KI selbst trainieren', '/newspaper/carlos-ki-selbst-trainieren', 'Artikel öffnen →'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 2 — Achtundneunzig Prozent Weihnachten
// ─────────────────────────────────────────────────────────────────────────────

const c02 = C('sp0e04c02', 1, 'Amic 2', 'Achtundneunzig Prozent Weihnachten', [

  S('sp0e04c02_klassenchat_ki_ergebnis', [
    classChat('Klasse 7b'),
    divider('Dienstag · 15:09 Uhr'),
    m(ch.carlos, 'ES LEBT!', '15:09'),
    m(ch.dominik, 'Digga, was!?', '15:09'),
    m(ch.carlos, 'Unser Modell! Ich schicke die Ergebnisse von heute gleich rum.', '15:10'),
    m(ch.dominik, 'Du hast einfach nur Weihnachtskugeln fotografiert.', '15:10'),
    m(ch.carlos, 'Ja. Und damit ein KI-Modell trainiert.', '15:10'),
    m(ch.dominik, 'Nerd.', '15:11'),
    m(ch.carlos, 'Danke.', '15:11'),
    m(ch.lisa, 'Ich war beim KI-Training heute Morgen dabei und verstehe trotzdem nur die Hälfte.', '15:11'),
    m(ch.carlos, 'Wir haben der KI Bilder von Weihnachtssachen gezeigt und dann von anderen Gegenständen, die nichts mit Weihnachten zu tun haben. Jetzt soll sie selbstständig neue Bilder zuordnen.', '15:12'),
    m(ch.markus, 'Die Banane hat verloren.', '15:12'),
    m(ch.dominik, 'BITTE WAS?', '15:13'),
    m(ch.carlos, 'Genau. Die KI ist sich ziemlich sicher, dass die Banane nicht zu Weihnachten gehört. Sie kriegt nur 3 Prozent Weihnachten!', '15:13'),
    m(ch.lisa, 'Klar! Was hat eine Banane mit Weihnachten zu tun?', '15:13'),
    m(ch.carlos, 'Eben!', '15:14'),
    m(ch.lisa, 'Und der Schokoweihnachtsmann hatte 98! Die KI weiß Bescheid!', '15:14'),
    m(ch.lukas, 'Vorsicht mit „weiß".', '15:14'),
    m(ch.lisa, 'Was?', '15:15'),
    m(ch.lukas, 'Unsere KI erkennt Muster. Was wirklich zu Weihnachten gehört, kann sie nicht wissen.', '15:15'),
    m(ch.dominik, 'Ok, Herr Professor.', '15:15'),
    img(ch.carlos, B('christmas_02-512.webp'), '15:16'),
  ]),

  S('sp0e04c02_klassenchat_feuerwehrauto', [
    classChat('Klasse 7b'),
    m(ch.chioma, 'Wartet, ich probiere dieses rote Spielzeug-Feuerwehrauto.', '15:17'),
    m(ch.carlos, 'Hier steht: „Weihnachten: 89 %".', '15:18'),
    m(ch.lisa, 'HÄ?', '15:18'),
    m(ch.mia, '😂', '15:18'),
    m(ch.dominik, 'HO HO HOOO! TATÜTATA!', '15:18', { reactions: [R('😂')] }),
    m(ch.markus, 'Weihnachten mit Blaulicht. 😂', '15:19'),
    m(ch.finn, 'klar gehört ein feuerwehrauto zu weihnachten!', '15:19'),
    m(ch.finn, 'hab vor jahren eins von oma und opa bekommen', '15:19'),
    m(ch.finn, 'das hole ich jedes weihnachten wieder raus', '15:19'),
    m(ch.lisa, 'Warum erkennt die KI das als Weihnachtssache?', '15:20'),
    m(ch.lukas, 'Ich kann nur vermuten: Das Feuerwehrauto ist rot und hat Lichter.', '15:20'),
    m(ch.chioma, 'Stimmt. Wir hatten sehr viele rote Weihnachtssachen und kaum rote Alltagsgegenstände.', '15:21'),
    m(ch.carlos, 'Wir müssen noch andere Beispiele ergänzen.', '15:21'),
    m(ch.lisa, 'Ja! Grüne und goldene Weihnachtssachen.', '15:21'),
    m(ch.yasmin, 'Und rote Gegenstände, die nicht zu Weihnachten gehören.', '15:22'),
    m(ch.chioma, 'Von wegen weniger Arbeit. 😮‍💨', '15:22'),
    divider('15:34 Uhr'),
    m(ch.carlos, 'Es hat geklappt, ein anderes Feuerwehrauto im Test bekommt jetzt nur noch 12 Prozent Weihnachten.', '15:34'),
    m(ch.lisa, 'Wir haben es geschafft!', '15:34'),
    m(ch.chioma, 'Für das Feuerwehr-Foto jedenfalls.', '15:35'),
    m(ch.mia, 'Und wieviel gibt die KI der Krippe?', '15:35'),
    m(ch.carlos, 'Ich probiere es.', '15:36'),
    m(ch.carlos, 'Nur 38 Prozent. Davon hatten wir kaum Beispiele.', '15:36'),
    m(ch.dominik, 'Jesus verliert gegen die Schokolade.', '15:37'),
    m(ch.markus, 'Ein Skandal.', '15:37'),
    m(ch.lisa, 'Aber eine Krippe gehört doch ganz klar zu Weihnachten!', '15:37'),
    m(ch.finn, 'für die ki wohl nicht', '15:38'),
  ]),

  S('sp0e04c02_switch_amy_weihnachten', [
    amyChat(),
    m(ch.amy, 'Und was gehört für dich unbedingt zu Weihnachten?'),
  ]),

  OR('sp0e04c02_or_weihnachten',
    'Was gehört für dich unbedingt zu Weihnachten?',
    {
      topics: ['reflect-understand'],
      category: 'PERSPECTIVE',
    }
  ),

  S('sp0e04c02_privat_mia_finn_2', [
    privateChat('Mia', 'Finn'),
    divider('15:46 Uhr'),
    m(ch.mia, 'Kommst du gleich zum Skatepark?', '15:46'),
    m(ch.finn, 'bin heute irgendwie müde', '15:46'),
    m(ch.mia, 'Schlecht geschlafen?', '15:47'),
    m(ch.finn, 'immer', '15:47'),
    m(ch.mia, 'Schlechte Gedanken?', '15:47'),
    m(ch.finn, 'hm. egal, ich lenk mich ab', '15:48'),
    m(ch.mia, 'Dann spielst du?', '15:48'),
    m(ch.finn, 'hm', '15:48'),
    m(ch.mia, 'Lenk dich lieber ab im Skatepark 😊', '15:49'),
    m(ch.mia, 'Tom ist auch da.', '15:49'),
    m(ch.finn, 'und du?', '15:49'),
    m(ch.mia, 'Klar.', '15:50'),
    m(ch.finn, 'na dann 😊', '15:50'),
  ]),

  S('sp0e04c02_privat_mia_finn_abends', [
    privateChat('Mia', 'Finn'),
    divider('Abends'),
    m(ch.mia, 'Dein Abgang vorhin war spektakulär.', '17:19'),
    m(ch.finn, 'bin halt ein naturtalent', '17:19'),
    m(ch.mia, 'Beim Fallen auf jeden Fall. 😀', '17:20'),
    m(ch.finn, 'hab den trick schon hundertmal geschafft! warum nicht heute?', '17:20'),
    m(ch.mia, 'Ist doch egal.', '17:20'),
    m(ch.finn, 'mir ist gerade alles irgendwie egal', '17:21'),
    m(ch.finn, 'hätte lieber zuhause bleiben sollen', '17:21'),
    m(ch.mia, 'Finde ich nicht.', '17:22'),
    m(ch.mia, 'Finn?', '17:22'),
    m(ch.finn, 'was?', '17:22'),
    m(ch.mia, 'Wenn dir deine Großeltern so wichtig sind, sprich mit ihnen. 🙂', '17:23'),
    m(ch.finn, 'ich komm schon klar', '17:23'),
  ]),

  S('sp0e04c02_klassenchat_chatgpt_vergleich', [
    classChat('Klasse 7b'),
    divider('18:31 Uhr'),
    m(ch.carlos, 'Zu unserem Problem mit KI und Weihnachten.', '18:31'),
    m(ch.igor, 'Carlos und ich haben uns nochmal mit Frau Schubert zusammen gesetzt und zum Vergleich ChatGPT gefragt, was zu Weihnachten gehört.', '18:32'),
    m(ch.lisa, 'Und?', '18:32'),
    m(ch.igor, 'Familie, Geschenke, zusammen feiern, anderen helfen … Das volle Programm.', '18:32'),
    m(ch.dominik, 'Unsere KI hat von uns wohl nur den Geschenketeil gelernt.', '18:33'),
    m(ch.lisa, 'Warum weiß ChatGPT so viel mehr?', '18:33'),
    m(ch.carlos, 'Die beiden können unterschiedliche Dinge. Unser Modell sortiert Bilder. Gelernt hat es aus unseren Beispielen. ChatGPT ist ein Sprachmodell. Das wurde mit riesigen Mengen an Trainingsdaten gefüttert.', '18:34'),
    m(ch.dominik, 'Und welches kann meine Hausaufgaben?', '18:34'),
    m(ch.lukas, '🙄', '18:35'),
    m(ch.chioma, 'Dann sollten wir in unser Modell vielleicht auch Hilfsbereitschaft aufnehmen.', '18:35', { replyTo: { text: 'Unsere KI hat von uns wohl nur den Geschenketeil gelernt.', speakerName: 'Dominik' } }),
    m(ch.carlos, 'Aber wie soll ich das fotografieren? 🤔', '18:36'),
    m(ch.dominik, 'Mach ein Foto von mir. Ich bin immer hilfsbereit.', '18:36'),
    m(ch.mia, '😂', '18:36'),
    m(ch.chioma, 'Und was schreiben wir jetzt auf unser Plakat? „Unsere KI erkennt Weihnachten" geht offenbar nicht.', '18:37'),
    m(ch.lisa, '„Was erkennt unsere KI als Weihnachten?"', '18:37'),
    m(ch.finn, 'und darunter ein feuerwehrauto', '18:38'),
    m(ch.chioma, 'Cool! 😄', '18:38'),
  ]),

  S('sp0e04c02_switch_amy_ki', [
    amyChat(),
  ]),

  IT('sp0e04c02_item_ki_lernen',
    'Beim zweiten Test erkannte die KI das Feuerwehrauto besser. Was können wir daraus schließen?',
    'judgement',
    'information_classify',
    [
      optSegs('a', 'Die KI hat jetzt verstanden, was Weihnachten ist.', 0,
        'Nicht ganz! Die KI erkennt Muster in den Bildern. Das bedeutet aber nicht, dass sie versteht, was Weihnachten für uns Menschen bedeutet.'),
      optSegs('b', 'Die KI hat mehr dazu gelernt. Bei anderen Bildern könnte sie sich trotzdem irren.', 3,
        'Genau! Das neue Training hat geholfen. Ob die KI auch andere Bilder richtig erkennt, müssen wir noch testen.'),
      optSegs('c', 'Die KI hat jetzt genug gelernt und braucht keine weiteren Trainingsbilder.', 1,
        'Das wissen wir noch nicht! Mit neuen Testbildern können wir herausfinden, wo die KI noch Schwierigkeiten hat.'),
      optSegs('d', 'Je mehr Bilder eine KI beim Training bekommt, desto besser wird sie automatisch.', 1,
        'Nicht unbedingt! Entscheidend ist auch, welche Bilder sie bekommt. Viele ähnliche Bilder helfen oft weniger als unterschiedliche, passende Beispiele.'),
    ],
    ['reflect-understand', 'info-check'],
  ),

  AF('sp0e04c02_af_ki', 'sp0e04c02_item_ki_lernen'),

  S('sp0e04c02_amy_tipp_ki', [
    amyChat(),
    m(ch.amy, '💡 Gut trainierte KI kann erstaunlich zuverlässig sein und uns viel Arbeit abnehmen. Entscheidend sind passende Trainingsdaten und gute Tests. Trotzdem bleibt sie nicht unfehlbar.'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 3 — Ein geheimer Weihnachtswunsch
// ─────────────────────────────────────────────────────────────────────────────

const c03 = C('sp0e04c03', 2, 'Amic 3', 'Ein geheimer Weihnachtswunsch', [

  S('sp0e04c03_klassenchat_chaos', [
    classChat('Klasse 7b'),
    divider('Mittwoch · 15:37 Uhr'),
    m(ch.chioma, 'Es gibt ein Problem.', '15:37'),
    m(ch.igor, 'Welches?', '15:37'),
    m(ch.chioma, 'Wir können morgen erst ab 15 Uhr aufbauen, vorher schreiben wir noch Physik. 😬 Nur eine Stunde zum Aufbauen.', '15:38'),
    m(ch.carlos, 'Und Aylin ist krank.', '15:38'),
    m(ch.chioma, 'Oh nein! Wer übernimmt jetzt ihre Aufgaben?', '15:39'),
    m(ch.chioma, '@Igor: Und die zwölf Päckchen für die Winterhilfe liegen auch noch nicht bereit.', '15:39'),
    m(ch.chioma, 'Das schaffen wir nie alles.', '15:39'),
    m(ch.carlos, 'Den Zeitplan regel ich mit Frau Schubert. Mal sehen, wie wir ihn mit ChatGPT noch optimieren können.', '15:40'),
    m(ch.markus, 'Warum nicht einfach unseren ganzen Klassenchat reinkopieren? Da steht alles.', '15:40'),
    m(ch.chioma, 'Auf keinen Fall! Da stehen auch private Sachen drinnen, das können wir nicht bringen.', '15:41'),
    m(ch.carlos, 'Keine Sorge. Wir geben nur die Aufgaben und Zeiten ein.', '15:41'),
    divider('16:06 Uhr'),
    m(ch.carlos, 'Fertig!', '16:06'),
    m(ch.chioma, 'Jetzt schon?', '16:06'),
    m(ch.carlos, 'Weihnachtswald als Deko, Mitmachstand, zusätzliche Aktionen. Mengen für das Buffet. Weihnachts-Songs. Aufgaben sind auch schon verteilt.', '16:07'),
    m(ch.lisa, 'Klingt gut!', '16:07'),
    divider('16:19 Uhr'),
    m(ch.carlos, 'Die KI hat auch Vorschläge für persönliche Weihnachtskarten gemacht.', '16:19'),
    m(ch.carlos, 'Hab euch die Datei per E-Mail geschickt.', '16:19'),
    m(ch.lukas, '😀 Für Chioma steht: „Bring auch im nächsten Jahr dein Leuchten in die Welt."', '16:20'),
    m(ch.dominik, 'Klingt nach einer kaputten Lichterkette.', '16:20'),
    m(ch.finn, 'den für mia nehmen wir nicht', '16:21'),
    m(ch.igor, 'Warum?', '16:21'),
    m(ch.finn, 'sie soll sich auf unvergessliche momente mit ihrer ganzen familie freuen', '16:21'),
    m(ch.mia, 'Oh.', '16:21'),
    m(ch.carlos, 'Mist. Die Grüße waren einfach zufällig.', '16:22'),
    m(ch.mia, 'Ist schon gut.', '16:22'),
    m(ch.finn, 'ich schreibe mias karte selbst', '16:22'),
    m(ch.dominik, 'Romeo schreibt seiner Angebeteten. 😻', '16:23'),
    m(ch.finn, 'lass das', '16:23'),
    m(ch.dominik, 'Nur Spaß.', '16:23'),
    m(ch.chioma, 'Für die Karten sollten wir die Texte echt selber schreiben, mit etwas Persönlichem.', '16:24'),
    m(ch.chioma, 'Wer mag, schreibt eine Karte und legt sie morgen in unsere Briefbox.', '16:24'),
  ]),

  S('sp0e04c03_klassenchat_paeckchen', [
    classChat('Klasse 7b'),
    divider('Etwas später'),
    m(ch.chioma, '@Carlos: Wo sind die Päckchen im KI-Plan?', '16:47'),
    m(ch.carlos, 'Moment.', '16:47'),
    m(ch.carlos, 'Oh nein. Hier steht: „Wegen Zeitmangels empfiehlt es sich, die Hilfsaktion auf nächste Woche zu verschieben."', '16:48'),
    m(ch.chioma, 'NÄCHSTE WOCHE?! Die werden aber MORGEN abgeholt!', '16:48'),
    m(ch.dominik, 'Wir müssen Prioritäten setzen. Hilfe wird total überbewertet.', '16:49'),
    m(ch.emma, 'Gar nicht. Das ist doch das Wichtigste zu Weihnachten.', '16:49'),
    m(ch.chioma, 'Und wir arbeiten daran seit Wochen. Sie müssen doch nur noch eingepackt werden. Igor?', '16:50'),
    m(ch.igor, 'Ich dachte, das kommt nicht mehr, stand nicht auf meiner Liste von ChatGPT.', '16:50'),
    m(ch.lukas, 'Und keiner hat die Liste kontrolliert?', '16:51'),
    m(ch.finn, 'sieht aus als feiern wir am ende nur die ki.', '16:51'),
    m(ch.dominik, 'Aber wenigstens pünktlich. 😂', '16:52'),
    m(ch.mia, 'Und ohne Päckchen. Mit fremden Wünschen.', '16:52'),
    m(ch.markus, 'Und 50 Litern Punsch.', '16:52'),
    m(ch.igor, 'WAS???', '16:53'),
    m(ch.markus, 'Steht so auf der Einkaufsliste.', '16:53'),
    m(ch.igor, 'Für die paar Leute?', '16:53'),
    m(ch.carlos, 'KI hat glaube ich für die ganze Schule kalkuliert.', '16:54'),
    m(ch.chioma, 'Okay. Stopp. Wir müssen alles noch einmal durchgehen. Was soll auf jeden Fall bleiben?', '16:54'),
    m(ch.emma, 'Die Päckchen.', '16:55'),
    m(ch.finn, 'selbstgeschriebene karten', '16:55'),
    m(ch.dominik, 'Und die 50 Liter Punsch?', '16:55'),
    m(ch.igor, 'Auf keinen Fall!!!', '16:56'),
    m(ch.chioma, 'Okay. Wir machen einen neuen Plan: UNSEREN.', '16:56'),
  ]),

  S('sp0e04c03_privat_mia_finn_wunsch', [
    privateChat('Mia', 'Finn'),
    divider('21:48 Uhr'),
    m(ch.mia, 'Noch wach?', '21:48'),
    m(ch.finn, 'ich versuch die weihnachtskarte zu schreiben', '21:49'),
    m(ch.finn, 'gar nicht so leicht. hab schon vier versuche zerknüllt. vielleicht war ki doch keine so schlechte idee', '21:49'),
    m(ch.finn, 'kann ich dir noch was anderes zeigen?', '21:50'),
    m(ch.mia, 'Klar.', '21:50'),
    m(ch.finn, 'aber nicht lachen', '21:50'),
    m(ch.mia, 'Versprochen.', '21:51'),
    m(ch.finn, 'ist ein weihnachtswunsch', '21:51'),
    img(ch.finn, B('christmas_03-512.webp'), '21:51'),
    m(ch.finn, 'ist bisschen kindisch oder', '21:51'),
    m(ch.mia, 'Überhaupt nicht.', '21:52'),
    m(ch.finn, 'ich weiß ja, dass es nicht klappt. aber wünschen darf man sichs ja', '21:52'),
    m(ch.mia, 'Weiß deine Mutter eigentlich, wie wichtig dir das ist?', '21:52'),
    m(ch.finn, 'weiß nicht', '21:53'),
    m(ch.finn, 'die hat schon genug stress', '21:53'),
    m(ch.mia, 'Vielleicht würde sie es gern wissen.', '21:53'),
    m(ch.finn, 'bringt doch eh nichts', '21:54'),
  ]),

  S('sp0e04c03_mia_tagebuch', [
    amyTip('📔 Mias Tagebuch\n\nWie süß ist das denn? Ich krieg mich gar nicht wieder ein.\nEr hat mir seinen geheimsten Wunsch gezeigt! Ich glaub, ich fliege!\nUnd jetzt? Ob ich ihm helfen soll? Oder einfach nichts tun? Wenn ich was sage, ist das dann ein Vertrauensbruch? Aber doch nett gemeint…'),
  ]),

  S('sp0e04c03_switch_amy', [
    amyChat(),
    m(ch.amy, 'Mia will Finn unbedingt helfen. Aber er hat seinen Weihnachtswunsch nur ihr gezeigt.'),
    m(ch.amy, 'Was würdest du jetzt an Mias Stelle tun?'),
  ]),

  OR('sp0e04c03_or_mia_helfen',
    'Was würdest du jetzt an Mias Stelle tun?',
    {
      topics: ['reflect-understand', 'talk-act'],
      category: 'PERSPECTIVE',
      bypassAi: true,
      fixedAmyReply: 'Manchmal ist es gar nicht so leicht zu entscheiden, ob man jemandem helfen soll oder sich lieber raus hält.',
    }
  ),

  AR('sp0e04c03_ar_mia', 'sp0e04c03_or_mia_helfen'),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 4 — Auf die Plätze, fertig, Weihnachtsfeier
// ─────────────────────────────────────────────────────────────────────────────

const c04 = C('sp0e04c04', 3, 'Amic 4', 'Auf die Plätze, fertig, Weihnachtsfeier', [

  S('sp0e04c04_klassenchat_vorbereitung', [
    classChat('Klasse 7b'),
    divider('Donnerstag · 13:42 Uhr'),
    m(ch.chioma, 'Leute, viel Glück bei Physik. Denkt dran: danach haben wir nur eine Stunde, um alles fertig zu machen.', '13:42'),
    m(ch.igor, 'Und die Päckchen werden auch um 16 Uhr abgeholt!', '13:43'),
    m(ch.dominik, 'Ich muss noch 50 Liter Punsch abbestellen.', '13:43'),
    m(ch.markus, 'Wer hat die eigentlich bestellt?? 😂', '13:44'),
    m(ch.markus, 'Die zwei fehlenden Stühle hab ich vorhin noch aus dem Musikraum geholt.', '13:44'),
    m(ch.finn, 'wen interessieren die zwei stühle? 😒', '13:44'),
    m(ch.carlos, 'Und wir haben den Plan überarbeitet. Ohne Zusatzaktionen und Weihnachtswald: Aufbau in vier Teams. Mit Zeiten und Materialliste. Wir haben alles noch mal geprüft.', '13:45'),
    m(ch.igor, 'So klappt´s!', '13:46'),
    m(ch.chioma, 'Und die Musik? Jonas?', '13:46'),
    m(ch.jonas, 'Die Gitarre steht bereit.', '13:47'),
  ]),

  S('sp0e04c04_klassenchat_feier', [
    classChat('Klasse 7b'),
    divider('15:56 Uhr'),
    m(ch.chioma, 'Wir haben es geschafft! 😀', '15:56'),
    divider('16:12 Uhr'),
    m(ch.igor, 'Die Päckchen für die Hilfsaktion wurden gerade abgeholt. Haben sich riesig gefreut! 🎉', '16:12'),
    m(ch.chioma, 'Kommt mal zum KI-Stand! Hier ist richtig was los! 🥳', '16:12'),
    m(ch.carlos, 'Eine Fünftklässlerin hat gerade einen roten Turnschuh getestet.', '16:13'),
    m(ch.lisa, 'Und?', '16:13'),
    m(ch.carlos, '81 Prozent Weihnachten! 😂', '16:13'),
    m(ch.dominik, 'Vielleicht waren das die Sneakers vom Weihnachtsmann?', '16:14'),
    m(ch.lukas, 'Sie wollte wissen, wie KI darauf kommt.', '16:14'),
    m(ch.carlos, 'Hab ich ihr erklärt. Jetzt sucht sie in ihrem Rucksack nach immer mehr Gegenständen.', '16:14'),
    m(ch.chioma, 'Cool, genau dafür haben wir den Stand doch gemacht! 😄', '16:15'),
  ]),

  S('sp0e04c04_switch_amy', [
    amyChat(),
    m(ch.amy, 'Erst hat der KI-Plan für Chaos gesorgt und die Überarbeitung hat viel Zeit gekostet. Jetzt läuft die Feier richtig gut!'),
    m(ch.amy, 'Was würdest du dir für dein nächstes Projekt davon abschauen?'),
  ]),

  OR('sp0e04c04_or_projekt',
    'Was würdest du dir für dein nächstes Projekt davon abschauen?',
    {
      topics: ['problem-solving', 'reflect-understand'],
      category: 'ACTION',
      bypassAi: true,
      fixedAmyReply: 'KI kann bei manchen Aufgaben helfen. Entscheidend ist, welche Aufgaben ihr ihr überlasst. Ihre Vorschläge solltet ihr prüfen und wichtige Entscheidungen selbst treffen.',
    }
  ),

  AR('sp0e04c04_ar_projekt', 'sp0e04c04_or_projekt'),

  S('sp0e04c04_privat_mia_finn_feier', [
    privateChat('Mia', 'Finn'),
    divider('16:13 Uhr'),
    m(ch.mia, 'Bin gerade mit Papa am Eingang. Wo bist du?', '16:13'),
    m(ch.finn, 'hinterm stand', '16:13'),
    m(ch.mia, 'Alles okay?', '16:14'),
    m(ch.finn, 'ja', '16:14'),
    typing('Finn schreibt'),
    typing('Finn löscht'),
    m(ch.finn, 'nein!', '16:15'),
    m(ch.finn, 'nichts ist ok', '16:15'),
    m(ch.mia, 'Was ist los? Soll ich kommen?', '16:15'),
    m(ch.finn, 'nicht mal meine mutter ist da. hat wieder wichtigeres zu tun', '16:16'),
    m(ch.mia, 'Sie kommt bestimmt gleich.', '16:16'),
    m(ch.finn, 'ja klar 🙄', '16:16'),
    m(ch.finn, 'passt schon', '16:17'),
  ]),

  S('sp0e04c04_privat_mia_tom', [
    privateChat('Mia', 'Tom'),
    divider('16:44 Uhr'),
    m(ch.mia, 'Hast du Finns Mutter gesehen? Sie wollte längst hier sein, mit…', '16:44'),
    m(ch.mia, 'Warte, ich glaube ich sehe sie schon.', '16:44'),
  ]),

  S('sp0e04c04_systemsteuerung', [
    sysImg(B('sp0e04c04_01-512.webp')),
  ]),

  S('sp0e04c04_privat_mia_finn_gitarre', [
    privateChat('Mia', 'Finn'),
    divider('16:46 Uhr'),
    m(ch.finn, 'jonas spielt richtig gut gitarre', '16:46'),
    m(ch.mia, 'Ich weiß. Ich sitze mit Papa hinten, ist schon richtig voll.', '16:47'),
    m(ch.finn, 'zwei stühle bleiben eh wieder leer', '16:47'),
    m(ch.mia, 'Bist du fertig am KI-Stand?', '16:47'),
    m(ch.finn, 'ja. markus ist jetzt da', '16:47'),
    m(ch.finn, 'lege gerade deine karte in die Briefbox 🙂', '16:48'),
    m(ch.finn, 'die mit dem skateboard auf dem umschlag ist für dich', '16:48'),
    m(ch.mia, 'Magst du nicht kurz rüberkommen?', '16:48'),
    typing('Finn tippt'),
    typing('Finn löscht'),
  ]),

  S('sp0e04c04_klassenchat_finn_geht', [
    classChat('Klasse 7b'),
    m(ch.finn, 'ok leute, ich werd hier nicht mehr gebraucht, ich verdrück mich'),
    m(ch.mia, 'Warte!'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 5 — Genau richtig
// ─────────────────────────────────────────────────────────────────────────────

const c05 = C('sp0e04c05', 4, 'Amic 5', 'Genau richtig', [

  S('sp0e04c05_klassenchat_finn_warte', [
    classChat('Klasse 7b'),
    divider('16:48 Uhr'),
    m(ch.finn, 'worauf soll ich noch warten?', '16:48'),
    m(ch.mia, 'Em… Auf mich! Em, ich will meine Karte.', '16:49'),
    m(ch.finn, 'die liegt doch in der briefbox. ich will los', '16:49'),
    m(ch.mia, 'Warte noch!', '16:49'),
    m(ch.mia, 'Ich will die Karte aber von dir persönlich.', '16:50'),
    m(ch.finn, 'hä? warum?', '16:50'),
    m(ch.dominik, '😂 Sie will ihren Liebesbrief!', '16:50'),
    m(ch.finn, '@mia: musst du das hier so ausbreiten?', '16:51', { replyTo: { text: '😂 Sie will ihren Liebesbrief!', speakerName: 'Dominik' } }),
    m(ch.mia, 'Finn! Komm halt einfach kurz rüber!', '16:51'),
    m(ch.finn, 'boah okay', '16:51'),
    typing('Finn tippt.'),
    m(ch.finn, 'alter', '16:52'),
    m(ch.finn, 'das gibts doch nicht 😲🤩', '16:52'),
    m(ch.finn, 'da sind… oma???', '16:52'),
    m(ch.finn, 'OPA!!!', '16:52'),
    m(ch.finn, 'meld mich später', '16:52'),
  ]),

  S('sp0e04c05_privat_yasmin_lisa', [
    privateChat('Yasmin', 'Lisa'),
    divider('16:52 Uhr'),
    m(ch.yasmin, 'OH MEIN GOTT 😭', '16:52'),
    m(ch.lisa, 'Hast du das gesehen??', '16:52'),
    m(ch.yasmin, 'Sooo süüüß ❤️', '16:53'),
    m(ch.yasmin, 'Finn hat seine Oma fast umgerannt. 😂', '16:53'),
    m(ch.lisa, 'Und jetzt lässt er sie nicht mehr los.', '16:53'),
    m(ch.yasmin, 'Ich hab sofort ein Foto gemacht.', '16:53'),
    m(ch.lisa, 'Zeig mal!', '16:54'),
    img(ch.yasmin, B('sp0e04c05_01-512.webp'), '16:54'),
    m(ch.lisa, 'OHHH 🥹', '16:54'),
    m(ch.lisa, 'Das musst du posten!', '16:54'),
    m(ch.yasmin, 'Nee.', '16:55'),
    m(ch.lisa, 'Warum nicht? Das ist doch so schön!', '16:55'),
    m(ch.yasmin, 'Ich glaub, das ist zu privat für den Gruppenchat.', '16:55'),
  ]),

  S('sp0e04c05_privat_mia_finn_oma_opa', [
    privateChat('Mia', 'Finn'),
    divider('17:36 Uhr'),
    m(ch.mia, 'Und? Wieder ansprechbar? 😄', '17:36'),
    m(ch.finn, 'ich fass es nicht', '17:37'),
    m(ch.finn, 'oma und opa sind echt hier', '17:37'),
    m(ch.mia, '😊', '17:37'),
    m(ch.finn, 'mama hat sie vom bahnhof abgeholt', '17:38'),
    m(ch.finn, 'sie bleiben sogar über weihnachten!!!', '17:38'),
    m(ch.finn, 'keine leeren stühle dieses Jahr 😊', '17:38'),
    m(ch.mia, 'Das freut mich für dich!', '17:38'),
    m(ch.finn, 'mia?', '17:39'),
    m(ch.mia, 'Ja?', '17:39'),
    m(ch.finn, 'mama sagt du hast damit zutun', '17:39'),
    m(ch.finn, 'das vergesse ich dir nie', '17:39'),
    m(ch.mia, 'Oh. Ich hoffe, das war ok?', '17:40'),
    typing('Finn tippt.'),
    typing('Finn löscht.'),
    m(ch.finn, 'das war das netteste, was jemals jemand für mich getan hat', '17:41'),
  ]),

  S('sp0e04c05_privat_mia_finn_plaetzchen', [
    privateChat('Mia', 'Finn'),
    divider('19:09 Uhr'),
    m(ch.finn, 'mein opa fragt, wer das mädchen mit der mütze ist und ob du morgen zu tee und keksen vorbei kommst', '19:09'),
    m(ch.finn, 'oma hat die besten plätzchen der welt mitgebracht', '19:09'),
    m(ch.mia, 'Klar, gerne. 😊', '19:10'),
    typing('Finn schreibt.'),
    typing('Finn löscht.'),
    m(ch.finn, 'hast du meine karte gelesen?', '19:11'),
    m(ch.mia, 'Klar. 😊 Danke, die ist schön. Super schön.', '19:11'),
    m(ch.finn, 'jetzt übertreib nicht', '19:12'),
    m(ch.mia, 'Nein, wirklich.', '19:12'),
    m(ch.mia, 'Besonders der Satz mit dem miesen Tag.', '19:12'),
    m(ch.finn, 'welcher?', '19:13'),
    m(ch.mia, '„Wenn du kommst, wird sogar ein mieser Tag noch gut. Sogar wenn du mich auslachst, wenn ich hinfalle."', '19:13'),
    m(ch.mia, 'Man sieht eindeutig, dass sie selbstgemacht ist, so windschief. 😉', '19:13'),
    m(ch.finn, 'soll ich dir eine schönere von der ki schreiben lassen?', '19:14'),
    m(ch.mia, 'Wage es ja nicht! 😂', '19:14'),
    m(ch.finn, 'frohe weihnachten mia', '19:14'),
    m(ch.mia, 'Frohe Weihnachten, Finn.', '19:15'),
  ]),

  S('sp0e04c05_systembild', [
    sysImg(B('sp0e04c05_02-512.webp')),
  ]),

  S('sp0e04c05_switch_amy', [
    amyChat(),
    m(ch.amy, 'Yasmin hat ein Foto von Finn mit Freudentränen gemacht. Sie könnte es im Klassenchat posten oder Finn privat schicken. Was würdest du an Yasmins Stelle tun? Und warum?'),
  ]),

  OR('sp0e04c05_or_foto',
    'Was würdest du an Yasmins Stelle tun? Und warum?',
    {
      topics: ['safe-online', 'reflect-understand'],
      category: 'PERSPECTIVE',
      bypassAi: true,
      fixedAmyReply: 'Ein Foto kann für einen Menschen eine schöne Erinnerung sein. Manchmal ist es aber zu privat, um es mit allen zu teilen. Frag deshalb, bevor du Bilder von anderen veröffentlichst.',
    }
  ),

  AR('sp0e04c05_ar_foto', 'sp0e04c05_or_foto'),

  CH('sp0e04c05_challenge_karte',
    'Finn hat seine Karte selbst geschrieben. Nicht perfekt, aber persönlich.\n\nWem möchtest du zu Weihnachten eine Freude machen?\nMit einer persönlichen Nachricht klappt es bestimmt. Vielleicht helfen dir diese drei Ideen:\n„Danke, dass du …"\n„Ich fand es besonders schön, als wir …"\n„Das hat mir geholfen, weil …"\n\nDu kannst deine Nachricht auf eine Karte schreiben, persönlich sagen oder digital verschicken. Hauptsache, sie kommt von dir.',
  ),

  S('sp0e04c05_artikel_carlos_ki', [
    bonusLink('carlos-ki-selbst-trainieren', 'KI selbst trainieren', '/newspaper/carlos-ki-selbst-trainieren', 'Artikel öffnen →'),
  ]),

  S('sp0e04c05_zeitung_carlos_lukas', [
    bonusLink('carlos-lukas-ki-im-muell', 'KI im Müll? Ziemlich genial! ♻️', '/newspaper/carlos-lukas-ki-im-muell', 'Artikel lesen →'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// EPISODE
// ─────────────────────────────────────────────────────────────────────────────

const sp0e04De: StoryEpisodeV02 = {
  id: 'sp0e04',
  seasonId: 'sp',
  episodeId: 'sp0e04',
  courseId: 'sp0e04',
  chapters: [c01, c02, c03, c04, c05],
};

export default sp0e04De;
