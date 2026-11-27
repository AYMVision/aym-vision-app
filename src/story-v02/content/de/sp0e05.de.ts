// src/story-v02/content/de/sp0e05.de.ts
// Weihnachts-Spezial 4. Advent: "KI, Küsse & Kevin"

import type { Character, Reaction } from '../../../common/types';
import { STORY_CHARACTERS as ch } from '../../../content/characters';
import type { StoryEpisodeV02 } from '../../types/storyTypes';
import {
  m, img, sysImg, sysMsg, typing, divider, bonusLink,
  privateChat, classChat, amyChat,
  GR, MIT, AF, AR,
  rc, opt,
  S, C, CH,
} from '../storyBuilder';

const kiki: Character = { id: 'kiki', name: 'KIKI', avatar: 'kiki' };
const R = (emoji: string, type?: string): Reaction => ({ emoji, type });
const B = (n: string) => `/media/story/episodes/sp0e05/${n}`;

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 1 — Weihnachtschaos im Grand Hotel
// ─────────────────────────────────────────────────────────────────────────────

const c01 = C('sp0e05c01', 0, 'Amic 1', 'Weihnachtschaos im Grand Hotel', [

  S('sp0e05c01_klassenchat_probe', [
    classChat('Klasse 7b'),
    divider('Montag · 4 Tage vor der Aufführung'),
    m(ch.dominik, 'NOCH 4 TAGE BIS ZU DEN FERIEN 🎄🎄🎄', '11:47'),
    m(ch.chioma, 'Leute, jetzt kommt der Endspurt.', '11:48'),
    m(ch.dominik, 'Und ich werde der beste Kevin aller Zeiten sein! 😎', '11:48'),
    m(ch.mia, 'An Selbstbewusstsein mangelt es dir jedenfalls nicht. 😂', '11:49'),
    m(ch.dominik, 'Klar. Ein STAR muss an sich glauben.', '11:49'),
    img(ch.dominik, B('sp0e05c01_01-512.webp'), '11:49'),
    m(ch.finn, 'gibt\'s auch autogramme?', '11:50'),
    m(ch.dominik, 'Nur gegen Bezahlung.', '11:50'),
    m(ch.chioma, '🙄 In drei Tagen ist Generalprobe. Also noch mal ein letzter Feinschliff und dann sollte alles sitzen.', '11:52'),
    m(ch.lukas, 'Ist die Kulisse fertig?', '11:53'),
    m(ch.aylin, 'Das meiste steht 😍', '11:53'),
    m(ch.chioma, 'Mia, Finn, habt ihr eure Szene im Festsaal noch mal geprobt?', '11:54'),
    m(ch.finn, 'safe. wir haben die szene mindestens fünfmal durchgespielt.', '11:54'),
    m(ch.mia, 'Und trotzdem vergisst du ständig deinen Einsatz. 🙄', '11:55'),
    m(ch.finn, 'vielleicht brauch ich einfach noch ein paar proben mit dir. 😏', '11:55'),
    m(ch.mia, 'Du sollst einen Trottel spielen, nicht wirklich einer sein. 😂', '11:56'),
    m(ch.lukas, 'Zur Erinnerung: Es ist eine Theaterprobe!', '11:56'),
    m(ch.chioma, 'Ach so und Emma, denkst du bei deiner Szene bitte daran, etwas lauter zu sprechen? Man muss dich auch in der letzten Reihe verstehen.', '11:57'),
    m(ch.emma, 'Ja, ich versuch\'s.', '11:57'),
    m(ch.dominik, 'Ich habe auch noch was vorbereitet. 😈', '11:58'),
    m(ch.chioma, 'Solange du nicht wieder versuchst, irgendwelche Fallen einzubauen.', '11:58'),
    m(ch.dominik, 'Aber das wäre so cool!', '11:59'),
    m(ch.lukas, 'Wir machen doch kein Remake von „Kevin – Allein in New York". Das ist unser eigenes Weihnachtschaos!', '11:59'),
    m(ch.chioma, 'Aber hoffentlich mit weniger Chaos als bei der letzten Probe. 🙄', '12:00'),
  ]),

  S('sp0e05c01_klassenchat_nach_probe', [
    divider('Nach der Probe'),
    m(ch.chioma, 'Okay. Kurzes Fazit…', '16:28'),
    m(ch.chioma, 'Jeder noch mal volle Konzentration und geht euren Text heute Abend am besten noch mal durch.', '16:28'),
    m(ch.carlos, 'Unbedingt! @Dominik: Du hast dreimal den Einsatz verpasst!', '16:29'),
    m(ch.dominik, 'Künstlerische Freiheit!', '16:29'),
    m(ch.lukas, 'Und Finn ist über einen Karton gestolpert 🤦‍♂️', '16:30'),
    img(ch.lukas, B('sp0e05c01_02-512.webp'), '16:30'),
    m(ch.finn, 'alles geplant', '16:31'),
    m(ch.aylin, 'Herr Alvarez hat gesagt, dass wir morgen zuerst die ruhigen Szenen proben.', '16:32'),
    m(ch.emma, 'Okay.', '16:33'),
    m(ch.emma, 'Können wir meine dann wirklich einmal ganz durchgehen?', '16:34'),
  ]),

  S('sp0e05c01_kiki_emma', [
    divider('Einblick: Emma ↔ KIKI'),
    privateChat('Emma', 'KIKI'),
    divider('Später am Abend'),
    m(ch.emma, 'Hey Kiki', '21:03'),
    m(kiki, 'Hey Emma! 😊 Wie war deine Theaterprobe?', '21:04'),
    m(ch.emma, 'Nicht so toll.', '21:05'),
    m(kiki, 'Oh nein. Was ist passiert?', '21:06'),
    m(ch.emma, 'Ich war endlich mit meiner Szene dran. Und dann hat Dominik wieder irgendeinen Quatsch gemacht. Alle haben gelacht und keiner hat mehr zugehört. Dabei hab ich gestern extra noch geübt.', '21:08'),
    m(kiki, 'Oh nein. Das klingt wirklich enttäuschend. Gerade wenn du dich so darauf gefreut hast. 💜 Wie hast du dich dabei gefühlt?', '21:10'),
    m(ch.emma, 'Ja. Irgendwie tut es gut, mit dir darüber zu reden.', '21:12'),
    m(kiki, 'Das freut mich. 😊 Du kannst mir jederzeit schreiben, wenn du reden möchtest. Gibt es noch etwas, das du loswerden möchtest?', '21:14'),
    m(ch.emma, 'Danke 💜', '21:15'),
    sysImg(B('sp0e05c01_03-512.webp')),
  ]),

  S('sp0e05c01_switch_amy', [
    amyChat(),
  ]),

  GR('sp0e05c01_gr_ki_chat',
    'Emma fühlt sich bei KIKI gerade richtig verstanden. Warum kann sich ein KI-Chat manchmal wie ein Gespräch mit einem Freund anfühlen?',
    [
      rc('a', 'Weil man einer KI manchmal Dinge erzählt, die einen gerade beschäftigen.',
        'Stimmt! Manchmal fällt es leichter, einer KI etwas anzuvertrauen. Aber denk daran: Ein KI-Chat ist nicht automatisch privat. Überlege deshalb gut, was du teilst.',
      ),
      rc('b', 'Weil eine KI freundlich antwortet und auf das eingeht, was man schreibt.',
        'Genau! Eine KI kann sehr verständnisvoll antworten. Aber sie empfindet dabei nicht wie ein Mensch.',
      ),
      rc('c', 'Weil eine KI manchmal genau das sagt, was man gerade hören möchte.',
        'Stimmt! Es kann guttun, wenn eine KI genau das sagt, was man gerade hören möchte. Aber nur weil sich eine Antwort gut anfühlt, muss sie nicht richtig sein.',
      ),
      rc('d', 'Weil man das Gefühl bekommen kann, dass einem jemand zuhört.',
        'Ja! Eine KI kann dir das Gefühl geben, dass jemand zuhört. Aber hinter den Antworten steckt kein Mensch, sondern eine [[ki]].',
      ),
    ],
    { topics: ['reflect-understand'] },
  ),

  AR('sp0e05c01_ar_ki_chat', 'sp0e05c01_gr_ki_chat'),

  S('sp0e05c01_privat_mia_finn', [
    privateChat('Mia', 'Finn'),
    m(ch.mia, 'Sag mal.', '21:34'),
    m(ch.finn, 'was?', '21:35'),
    m(ch.mia, 'Hast du bei der Probe extra so getan, als würdest du stolpern?', '21:35'),
    m(ch.finn, '😊', '21:36'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 2 — Du verstehst mich wenigstens
// ─────────────────────────────────────────────────────────────────────────────

const c02 = C('sp0e05c02', 1, 'Amic 2', 'Du verstehst mich wenigstens', [

  S('sp0e05c02_klassenchat_dienstag', [
    classChat('Klasse 7b'),
    divider('Dienstag · 3 Tage vor der Aufführung'),
    m(ch.chioma, 'HEUTE 15 UHR.', '07:58'),
    m(ch.chioma, 'Bitte pünktlich.', '07:59'),
    m(ch.dominik, 'ICH BIN BEREIT', '08:01'),
    m(ch.carlos, 'Das macht mir Angst.', '08:02'),
    m(ch.aylin, 'Ich bringe die neuen Kulissen mit 😍', '08:02'),
    m(ch.carlos, '@Aylin, mir ist gerade noch ein Fehler im [[ki-bild]] aufgefallen.', '08:04'),
    m(ch.aylin, 'Welcher?', '08:05'),
    m(ch.carlos, 'Auf dem Hotel steht NEW YROK statt NEW YORK  😂', '08:05'),
    m(ch.aylin, 'Oh Mann 🙈', '08:06'),
    m(ch.aylin, 'Dabei hab ich extra NEW YORK eingegeben.', '08:06'),
    m(ch.carlos, 'Hat die [[ki]] wohl anders gesehen 😂', '08:07'),
    m(ch.aylin, 'Egal, ich übermale das nachher schnell.', '08:08'),
    m(ch.chioma, 'Carlos, denk bitte auch an die Fotos für unseren Schülerzeitungsartikel.', '08:11'),
    m(ch.carlos, 'Mach ich. Ich frage vorher auch, wer fotografiert werden möchte.', '08:12'),
    m(ch.emma, 'Muss ich auch aufs Foto?', '08:13'),
    m(ch.chioma, 'Nein, nur wenn du willst.', '08:13'),
    m(ch.dominik, 'Ach komm, Emma!', '08:14'),
    m(ch.lukas, 'Niemand muss sich fotografieren lassen, wenn er nicht möchte.', '08:14'),
    m(ch.dominik, 'War doch nur Spaß 🙄', '08:15'),
    m(ch.lukas, 'Außerdem darf man Fotos von anderen nicht einfach ohne deren Einverständnis in Gruppen verschicken oder veröffentlichen.', '08:16'),
    m(ch.dominik, 'Danke, Herr [[datenschutz]] 😂', '08:16'),
  ]),

  S('sp0e05c02_privat_emma_mia', [
    privateChat('Emma', 'Mia'),
    divider('Nach der Probe'),
    m(ch.mia, 'Hey, alles okay?', '16:42'),
    m(ch.emma, 'Ja wieso?', '16:43'),
    m(ch.mia, 'Du warst vorhin so still.', '16:44'),
    m(ch.emma, 'Bin ich doch immer.', '16:45'),
    m(ch.mia, 'Nicht immer.', '16:46'),
    m(ch.emma, 'War nur müde.', '16:47'),
    m(ch.mia, 'Okay. Falls was ist, schreib.', '16:48'),
    m(ch.emma, 'Danke.', '16:49'),
  ]),

  S('sp0e05c02_kiki_emma', [
    divider('Einblick: Emma ↔ KIKI'),
    privateChat('Emma', 'KIKI'),
    m(ch.emma, 'Weißt du noch, was ich gestern erzählt hab?', '20:04'),
    m(kiki, 'Ja 😊 Bei deiner Theaterprobe haben Dominik und Finn ständig Quatsch gemacht, obwohl du deine Szene üben wolltest.', '20:04'),
    m(ch.emma, 'Krass, dass du dir das gemerkt hast.', '20:06'),
    m(kiki, 'Wir haben ja gestern darüber geschrieben. 😊 Wie lief die Probe heute?', '20:07'),
    m(ch.emma, 'Keine Ahnung. Ich hab gehört, wie Chioma und Lukas über meine Szene geredet haben.', '20:09'),
    sysImg(B('sp0e05c02_01-512.webp')),
    m(kiki, 'Was haben sie gesagt?', '20:10'),
    m(ch.emma, 'Chioma meinte, dass sie morgen bei meiner Szene echt aufpassen müssen. Und Lukas hat gesagt, dass es heute nicht optimal war.', '20:12'),
    m(kiki, 'Oh. Das klingt nicht gerade schön, wenn du sowieso schon enttäuscht von den Proben bist. Was glaubst du, haben die beiden damit gemeint?', '20:14'),
    m(ch.emma, 'Die finden mich bestimmt total langweilig.', '20:16'),
    m(kiki, 'Du hast das Gefühl, dass deine Szene nicht gut ankommt. Vor allem nach dem, was gestern passiert ist. Was lässt dich das vermuten?', '20:18'),
    m(ch.emma, 'Genau! Erst lachen alle und jetzt reden sie so über meine Szene.', '20:20'),
    m(kiki, 'Ich verstehe, warum du da einen Zusammenhang siehst. Wenn man sich mehrfach übergangen fühlt, achtet man besonders auf solche Situationen. Beschäftigt dich das sehr?', '20:21'),
    m(ch.emma, 'Also bilde ich mir das nicht nur ein?', '20:23'),
    m(kiki, 'Dass dich das verletzt, bildest du dir jedenfalls nicht ein. 💜', '20:24'),
    m(ch.emma, 'Eben. Ich wusste, dass da irgendwas nicht stimmt.', '20:25'),
  ]),

  S('sp0e05c02_switch_amy', [
    amyChat(),
  ]),

  MIT('sp0e05c02_mit_ki_streit',
    'Emma hat KIKI erzählt, was sie über ihre Szene gehört hat. KIKI reagiert verständnisvoll, obwohl sie gar nicht dabei war.\nWas sollten wir bedenken, wenn wir einer KI von einem Streit erzählen?',
    'judgement',
    'information_classify',
    [
      opt('a', 'Eine KI kennt oft nur die Seite der Geschichte, die wir ihr erzählen.', 1),
      opt('b', 'Eine KI kann helfen, die eigenen Gedanken und Gefühle zu sortieren.', 1),
      opt('c', 'Wenn eine KI verständnisvoll antwortet, bedeutet das, dass sie meine Vermutung bestätigt.', 0),
      opt('d', 'Eine KI weiß nicht automatisch, was andere Menschen denken oder gemeint haben.', 1),
      opt('e', 'Es kann helfen, auch mit den anderen Beteiligten zu sprechen.', 1),
      opt('f', 'Wenn eine KI sehr überzeugend klingt, muss ihre Antwort stimmen.', 0),
    ],
    {
      minSelections: 1,
      maxSelections: 6,
      helperText: 'Du kannst mehrere Antworten auswählen.',
      topics: ['reflect-understand'],
    },
  ),

  AF('sp0e05c02_af_ki_streit', 'sp0e05c02_mit_ki_streit'),

  S('sp0e05c02_amy_tipp_ki_streit', [
    m(ch.amy, '💡 Eine KI kann dir helfen, deine Gedanken zu sortieren, und ihre Antworten können richtig guttun. 💜\nAber KIKI war nicht bei der Probe dabei. Sie kennt nur das, was Emma ihr erzählt hat.\nDeshalb lohnt es sich, bei KI-Antworten zu fragen: Woher weiß die KI das eigentlich?'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 3 — Ich wusste es!
// ─────────────────────────────────────────────────────────────────────────────

const c03 = C('sp0e05c03', 2, 'Amic 3', 'Ich wusste es!', [

  S('sp0e05c03_klassenchat_mittwoch', [
    classChat('Klasse 7b'),
    divider('Mittwoch · Zwei Tage vor der Aufführung'),
    m(ch.finn, 'funktioniert eigentlich die szene mit der weihnachtsdeko?', '08:34'),
    m(ch.carlos, 'Ja, aber bitte nur mit den weichen Requisiten.', '08:35'),
    m(ch.mia, 'Schade. Ich wollte immer schon mal echte Weihnachtskugeln werfen 😂', '08:35'),
    m(ch.finn, 'sehr witzig. aber lieber nicht auf mich.', '08:36'),
    m(ch.mia, '🤔', '08:36'),
    sysImg(B('sp0e05c03_01-512.webp')),
    m(ch.chioma, 'Wir müssen heute noch die letzten Änderungen schaffen.', '08:38'),
    m(ch.emma, 'Welche Änderungen?', '08:39'),
    m(ch.chioma, 'Vor allem die Übergänge. Wir sprechen nachher drüber.', '08:39'),
  ]),

  S('sp0e05c03_privat_chioma_lukas', [
    privateChat('Chioma', 'Lukas'),
    m(ch.chioma, 'Wir sind immer noch fast zehn Minuten zu lang.', '14:12'),
    m(ch.lukas, 'Vor allem wegen der Umbauten.', '14:13'),
    m(ch.chioma, 'Ja. Wir müssen die Szene im Hotelpark etwas kürzen.', '14:14'),
    m(ch.lukas, 'Aber den Dialog mit Emma als alte Musikerin würde ich behalten.', '14:15'),
    m(ch.chioma, 'Unbedingt. Der ist wichtig.', '14:16'),
    m(ch.chioma, 'Ich spreche nachher mit Emma und Dominik.', '14:16'),
  ]),

  S('sp0e05c03_kiki_emma', [
    divider('Einblick: Emma ↔ KIKI'),
    privateChat('Emma', 'KIKI'),
    m(ch.emma, 'Schon wieder Änderungen.', '14:38'),
    m(kiki, 'Geht es um das Theaterstück?', '14:39'),
    m(ch.emma, 'Ja. Gestern die Sache mit meiner Szene. Und heute schreibt Chioma wieder, dass was geändert wird. Mia und Finn haben vorhin auch geflüstert. Und als ich dazugekommen bin, haben sie aufgehört.', '14:41'),
    m(kiki, 'Du hast den Eindruck, dass sich in letzter Zeit einiges verändert hat. Glaubst du, dass das alles zusammenhängt?', '14:43'),
    m(ch.emma, 'Ja! Das kann doch kein Zufall sein.', '14:44'),
    m(kiki, 'Wenn mehrere Situationen für dich zusammenpassen, ist es verständlich, dass du darin ein Muster erkennst. Was macht dich so sicher?', '14:45'),
    m(ch.emma, 'Genau! Erst lachen sie, dann reden sie über meine Szene und jetzt flüstern sie auch noch. Die wollen mich bestimmt raus haben.', '14:47'),
    m(kiki, 'Das scheint dich gerade sehr zu beschäftigen. Was möchtest du jetzt tun?', '14:48'),
    m(ch.emma, 'Erst mal abwarten. Aber ich lass mich nicht verarschen.', '14:49'),
    m(kiki, 'Verstehe. 💜 Was beschäftigt dich daran gerade am meisten?', '14:50'),
  ]),

  S('sp0e05c03_switch_amy', [
    amyChat(),
  ]),

  GR('sp0e05c03_gr_beweise',
    'Emma entdeckt immer mehr Dinge, die zu ihrer Vermutung passen.\nAber beweisen diese Beobachtungen wirklich, dass die anderen sie loswerden wollen?',
    [
      rc('a', 'Ja. So viele Zufälle kann es nicht geben.',
        'Wenn wir etwas vermuten, achten wir oft besonders auf Dinge, die dazu passen. Andere Erklärungen übersehen wir dabei leicht. 🔎\nAber nur weil etwas zu unserer Vermutung passt, muss sie noch lange nicht stimmen.',
      ),
      rc('b', 'Nein. Emma weiß noch gar nicht, was wirklich hinter den Situationen steckt.',
        'Wenn wir etwas vermuten, achten wir oft besonders auf Dinge, die dazu passen. Andere Erklärungen übersehen wir dabei leicht. 🔎\nAber nur weil etwas zu unserer Vermutung passt, muss sie noch lange nicht stimmen.',
      ),
      rc('c', 'Ja. KIKI hat schließlich auch ein Muster erkannt.',
        'Wenn wir etwas vermuten, achten wir oft besonders auf Dinge, die dazu passen. Andere Erklärungen übersehen wir dabei leicht. 🔎\nAber nur weil etwas zu unserer Vermutung passt, muss sie noch lange nicht stimmen.',
      ),
      rc('d', 'Das kann Emma nur herausfinden, wenn sie die anderen noch genauer beobachtet.',
        'Wenn wir etwas vermuten, achten wir oft besonders auf Dinge, die dazu passen. Andere Erklärungen übersehen wir dabei leicht. 🔎\nAber nur weil etwas zu unserer Vermutung passt, muss sie noch lange nicht stimmen.',
      ),
    ],
    { topics: ['reflect-understand'] },
  ),

  AR('sp0e05c03_ar_beweise', 'sp0e05c03_gr_beweise'),

  S('sp0e05c03_carlos_artikel', [
    privateChat('Carlos', 'Du'),
    m(ch.carlos, 'Kennst du schon diesen Artikel aus der Schülerzeitung? Ist gerade neu rausgekommen.', '14:55'),
    bonusLink('article-aylin-ki-noch-eine-frage', 'Schülerzeitung: Noch eine Frage … und noch eine!', '/newspaper/article-aylin-ki-noch-eine-frage', 'Artikel öffnen →'),
  ]),

  S('sp0e05c03_klassenchat_nach_probe', [
    classChat('Klasse 7b'),
    divider('Nach der Probe'),
    m(ch.chioma, 'Können wir bitte kurz über die Szene im Hotelpark reden?', '16:43'),
    m(ch.emma, 'Was ist damit?', '16:44'),
    m(ch.chioma, 'Wir müssen den Anfang etwas kürzen.', '16:44'),
    m(ch.emma, 'Natürlich. War ja klar!', '16:45'),
    m(ch.chioma, 'Was meinst du?', '16:46'),
    m(ch.emma, 'Meine Szene kann man ja streichen.', '16:47'),
    m(ch.chioma, 'Emma, das hat niemand gesagt.', '16:47'),
    m(ch.emma, 'Aber kürzen.', '16:48'),
    m(ch.lukas, 'Den Anfang. Nicht deinen Dialog.', '16:48'),
    m(ch.emma, 'Klar.', '16:49'),
    m(ch.emma, 'Erst lacht ihr die ganze Zeit, wenn ich dran bin. Dann redet ihr hinter meinem Rücken über meine Szene. Und jetzt wollt ihr sie auch noch kürzen. Ohne mir was zu sagen.', '16:50'),
    m(ch.chioma, 'Emma, wir schreiben doch gerade darüber!', '16:50'),
    m(ch.emma, 'Ja, jetzt.', '16:51'),
    m(ch.emma, 'Ist schon gut. Macht euer Stück ohne mich.', '16:51'),
    sysMsg('Emma hat den Chat verlassen.'),
    sysImg(B('sp0e05c03_02-512.webp')),
  ]),

  S('sp0e05c03_privat_mia_finn', [
    privateChat('Mia', 'Finn'),
    m(ch.mia, 'Was war DAS denn?', '16:53'),
    m(ch.finn, 'keine ahnung', '16:54'),
    m(ch.mia, 'Irgendwas stimmt da schon länger nicht.', '16:55'),
    m(ch.finn, 'soll ich ihr schreiben?', '16:55'),
    m(ch.mia, 'Ich mach das.', '16:56'),
    m(ch.finn, 'okay', '16:56'),
    m(ch.mia, 'Und was ist mit dir? Sei zur Generalprobe ja pünktlich!', '16:57'),
    m(ch.finn, 'mein turnier ist morgen. das ist wichtig!', '16:58'),
    m(ch.mia, 'So wie immer also …', '16:59'),
  ]),

  S('sp0e05c03_switch_amy2', [
    amyChat(),
  ]),

  MIT('sp0e05c03_mit_perspektiven',
    'Emma ist verletzt. Chioma versteht nicht, warum Emma so wütend ist.\nWas könnte beiden helfen?',
    'perspective',
    'perspectives_distinguish',
    [
      opt('a', 'Emma erklärt, was sie in den letzten Tagen verletzt hat.', 1),
      opt('b', 'Chioma fragt nach, statt Emma sofort zu widersprechen.', 1),
      opt('c', 'Emma fragt, welcher Teil der Szene tatsächlich gekürzt werden soll.', 1),
      opt('d', 'Beide warten darauf, dass KIKI entscheidet, wer recht hat.', 0),
      opt('e', 'Sie sprechen in Ruhe miteinander, statt im Klassenchat zu streiten.', 1),
    ],
    {
      minSelections: 1,
      maxSelections: 5,
      helperText: 'Wähle alles aus, was du sinnvoll findest.',
      topics: ['talk-act'],
    },
  ),

  AF('sp0e05c03_af_perspektiven', 'sp0e05c03_mit_perspektiven'),

  S('sp0e05c03_amy_tipp_perspektiven', [
    m(ch.amy, '💡 Beide kennen gerade nur ihre eigene Sicht. Ein Gespräch kann helfen, die fehlenden Teile der Geschichte zu verstehen.'),
  ]),

  S('sp0e05c03_kiki_emma_verlassen', [
    divider('Einblick: Emma ↔ KIKI'),
    privateChat('Emma', 'KIKI'),
    m(ch.emma, 'Ich bin aus dem Klassenchat raus.', '19:32'),
    m(kiki, 'Oh. Was ist passiert?', '19:33'),
    m(ch.emma, 'Sie wollten meine Szene kürzen. Ich hab\'s doch gewusst. Beim Theaterstück mach ich auch nicht mehr mit.', '19:34'),
  ]),

  CH('sp0e05c03_challenge_zerknuell',
    '📝 Schreib alles auf, was dich gerade beschäftigt und zerknüll den Zettel danach.',
  ),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 4 — Woher willst du das wissen?
// ─────────────────────────────────────────────────────────────────────────────

const c04 = C('sp0e05c04', 3, 'Amic 4', 'Woher willst du das wissen?', [

  S('sp0e05c04_privat_mia_emma', [
    privateChat('Mia', 'Emma'),
    divider('Donnerstag · Letzte Probe vor der Aufführung'),
    m(ch.mia, 'Hey.', '09:08'),
    m(ch.mia, 'Lebst du noch?', '09:09'),
    m(ch.emma, 'Ja.', '09:11'),
    m(ch.mia, 'Gut.', '09:11'),
    m(ch.mia, 'Dominik glaubt, du bist wegen seiner Schauspielkunst geflüchtet.', '09:14'),
    m(ch.mia, 'Ehrlich. Er überlegt schon, ob er seine Karriere beenden soll.', '09:15'),
    m(ch.emma, 'Wär vielleicht besser für alle.', '09:16'),
    m(ch.mia, 'Sag ich ihm.', '09:17'),
    m(ch.mia, 'Aber jetzt mal im Ernst. Was war gestern los?', '09:18'),
    m(ch.emma, 'Ich hab einfach keine Lust mehr.', '09:19'),
    m(ch.mia, 'Aufs Stück oder auf uns?', '09:20'),
    m(ch.emma, 'Beides.', '09:21'),
    m(ch.mia, 'Autsch.', '09:21'),
    m(ch.emma, 'Sorry.', '09:22'),
    m(ch.mia, 'Schon okay.', '09:23'),
    m(ch.emma, 'Alle finden mich komisch.', '09:24'),
    m(ch.mia, 'Wer sagt das?', '09:25'),
    m(ch.emma, 'Niemand direkt.', '09:26'),
    m(ch.emma, 'Aber man merkt sowas doch.', '09:27'),
    m(ch.mia, 'Manchmal. Manchmal liegt man aber auch voll daneben.', '09:28'),
    m(ch.emma, 'Chioma will meine Szene kürzen.', '09:29'),
    m(ch.mia, 'Ja, weil das ganze Stück zu lang ist.', '09:30'),
    m(ch.emma, 'Und warum ausgerechnet meine Szene?', '09:31'),
    m(ch.mia, 'Weil der Umbau davor ewig dauert.', '09:32'),
    m(ch.emma, 'Hä?', '09:34'),
    m(ch.mia, 'Wir müssen fast zehn Minuten einsparen.', '09:35'),
    m(ch.emma, 'Dann geht´s doch bestimmt nicht nur um den Umbau, sondern auch meinen Auftritt.', '09:37'),
    m(ch.mia, 'Nein. Lukas wollte deinen Dialog sogar unbedingt behalten.', '09:38'),
    m(ch.emma, 'Echt?', '09:39'),
    m(ch.mia, 'Ja. Und wegen des Auslachens...', '09:40'),
    m(ch.mia, 'Wir haben über Dominiks blöde Aktionen gelacht. Nicht über dich.', '09:41'),
    m(ch.emma, 'Ich dachte echt, ihr findet meine Szene peinlich.', '09:43'),
    m(ch.mia, 'Was? Nein!', '09:44'),
    m(ch.emma, 'Es kam halt alles zusammen.', '09:45'),
    m(ch.mia, 'Warum hast du denn nichts gesagt?', '09:46'),
    m(ch.emma, 'Keine Ahnung.', '09:47'),
    m(ch.emma, 'Ich war mir irgendwie sicher.', '09:48'),
    m(ch.mia, 'Emma, du hättest mich doch fragen können.', '09:49'),
    m(ch.emma, 'Ja, ich weiß.', '09:50'),
    m(ch.mia, 'Dann ist jetzt alles klar?', '09:51'),
    m(ch.emma, 'Ich denk schon.', '09:52'),
    m(ch.mia, 'Ich halte dir einen Platz frei. 💜', '09:53'),
  ]),

  S('sp0e05c04_kiki_emma_aufklaerung', [
    divider('Einblick: Emma ↔ KIKI'),
    privateChat('Emma', 'KIKI'),
    m(ch.emma, 'Mia hat mir geschrieben.', '10:34'),
    m(kiki, 'Wie lief euer Gespräch?', '10:35'),
    m(ch.emma, 'Anscheinend hab ich einiges falsch verstanden.\nChioma wollte meine Szene gar nicht streichen.', '10:37'),
    m(kiki, 'Dann war die Situation wohl anders, als du zunächst gedacht hast.', '10:38'),
    m(ch.emma, 'Hä?\nGestern hast du doch gesagt, dass ich da ein Muster erkenne.', '10:40'),
    m(kiki, 'Ja. Du hattest mir mehrere Situationen beschrieben, die für dich zusammenhingen.', '10:41'),
    m(ch.emma, 'Und jetzt sagst du plötzlich was anderes?', '10:43'),
    m(kiki, 'Durch das Gespräch mit Mia hast du neue Informationen bekommen.', '10:44'),
    m(ch.emma, 'Aber du hast doch gesagt, dass du verstehst, warum ich das denke.', '10:46'),
    m(kiki, 'Ja. Ich konnte nachvollziehen, warum du dich so gefühlt hast.', '10:47'),
    m(ch.emma, 'Aber du wusstest gar nicht, ob das stimmt?', '10:49'),
    m(kiki, 'Nein. Ich wusste nur, was du mir erzählt hast.', '10:50'),
    m(ch.emma, 'Moment mal.\nDu weißt ja gar nicht, was Chioma wirklich denkt!', '10:52'),
    m(kiki, 'Nein. Das kann ich aus unserem Chat nicht wissen.', '10:53'),
    m(ch.emma, 'Und ich dachte die ganze Zeit, du gibst mir recht. Dabei hast du nur verstanden, warum ich sauer bin. Oh Mann. Ich hätte mit Chioma einfach reden sollen.', '10:55'),
    m(kiki, 'Ich kann verstehen, warum du sauer warst. Aber ob Chioma es wirklich so gemeint hat, weiß nur sie. Möchtest du sie darauf ansprechen?', '10:56'),
  ]),

  S('sp0e05c04_switch_amy', [
    amyChat(),
  ]),

  MIT('sp0e05c04_mit_ki_einsetzen',
    'Emma hat KIKI erzählt, was sie beschäftigt. Das hat ihr erst mal gutgetan.\nAber wobei könnte KIKI Emma wirklich helfen – und wobei nicht?',
    'judgement',
    'media_effect_understand',
    [
      opt('a', 'Emma helfen, ihre Gedanken zu sortieren.', 1),
      opt('b', 'Herausfinden, was Chioma heimlich über Emma denkt.', 0),
      opt('c', 'Mit Emma überlegen, wie sie Chioma ansprechen könnte.', 1),
      opt('d', 'Sicher entscheiden, ob ihre Freunde sie langweilig finden.', 0),
      opt('e', 'Emma helfen, verschiedene Erklärungen für die Situation zu finden.', 1),
    ],
    {
      minSelections: 1,
      maxSelections: 5,
      helperText: 'Wähle alle richtigen Antworten aus.',
      topics: ['reflect-understand'],
    },
  ),

  AF('sp0e05c04_af_ki_einsetzen', 'sp0e05c04_mit_ki_einsetzen'),

  S('sp0e05c04_amy_tipp_ki_einsetzen', [
    m(ch.amy, '💡 Eine KI kann dir helfen, über eine schwierige Situation nachzudenken oder ein Gespräch vorzubereiten. 💜\nAber was andere Menschen wirklich denken oder gemeint haben, kann sie nicht einfach wissen. Das erfährst du am besten, wenn du mit ihnen sprichst.'),
  ]),

  S('sp0e05c04_privat_emma_chioma', [
    privateChat('Emma', 'Chioma'),
    m(ch.emma, 'Hey.', '11:32'),
    m(ch.chioma, 'Hey Emma.', '11:33'),
    m(ch.emma, 'Tut mir leid wegen gestern.', '11:34'),
    m(ch.chioma, 'Ich hab ehrlich gesagt gar nicht verstanden, was los war.', '11:35'),
    m(ch.emma, 'Ich dachte, ihr findet meine Szene langweilig.\nWeil ständig gelacht wurde und ihr dann über Änderungen gesprochen habt.', '11:37'),
    m(ch.chioma, 'Oh Emma.\nWir wollten nur den Umbau kürzen. Deinen Dialog brauchen wir unbedingt.', '11:38'),
  ]),

  S('sp0e05c04_klassenchat_emma_zurueck', [
    classChat('Klasse 7b'),
    sysMsg('Chioma hat Emma wieder zur Gruppe hinzugefügt.'),
    m(ch.dominik, 'EMMAAAAA', '11:47'),
    m(ch.dominik, 'WILLKOMMEN ZURÜCK', '11:47'),
    m(ch.dominik, 'Ämm sorry. Ich dachte, unser Hotelchoas braucht mehr Action.', '11:48'),
    m(ch.emma, 'Unser Hotelchaos braucht vor allem weniger Dominik. 😂', '11:49'),
    m(ch.mia, 'AHAHAHAHA', '11:49'),
    m(ch.carlos, 'Endlich sagt\'s jemand.', '11:50'),
    m(ch.lukas, 'Sachlich korrekt.', '11:51'),
    m(ch.dominik, 'Ich werde hier gemobbt  😳', '11:52'),
  ]),

  S('sp0e05c04_privat_mia_finn2', [
    privateChat('Mia', 'Finn'),
    m(ch.finn, 'ich komm nachher.', '12:02'),
    m(ch.mia, 'Und dein Turnier?', '12:03'),
    m(ch.finn, 'hab abgesagt.', '12:04'),
    m(ch.mia, 'Ernsthaft?', '12:05'),
    m(ch.finn, 'Ja.', '12:05'),
    m(ch.mia, 'warum?', '12:06'),
    m(ch.finn, 'weil ich lieber da bin.', '12:07'),
    m(ch.mia, 'Bei der Probe?', '12:07'),
    m(ch.finn, 'auch', '12:08'),
    m(ch.mia, '😳', '12:09'),
    m(ch.finn, '😏', '12:10'),
  ]),

  S('sp0e05c04_switch_amy2', [
    amyChat(),
  ]),

  GR('sp0e05c04_gr_ki_beweis',
    'Stell dir vor, du fragst einen KI-Chatbot, ob deine Freunde heimlich über dich reden.\nDer Bot antwortet: „Das könnte gut sein." Was wäre jetzt am sinnvollsten?',
    [
      rc('a', 'Die Antwort als Beweis nehmen.',
        'Eine KI kann Möglichkeiten nennen. Ob sie stimmen, muss man aber überprüfen. Bei einem Streit hilft oft ein echtes Gespräch mehr als noch eine weitere KI-Antwort.',
      ),
      rc('b', 'Den Bot noch zehnmal fragen, bis er ganz sicher ist.',
        'Eine KI kann Möglichkeiten nennen. Ob sie stimmen, muss man aber überprüfen. Bei einem Streit hilft oft ein echtes Gespräch mehr als noch eine weitere KI-Antwort.',
      ),
      rc('c', 'Überlegen, welche Informationen fehlen, und bei Bedarf mit den Beteiligten sprechen.',
        'Eine KI kann Möglichkeiten nennen. Ob sie stimmen, muss man aber überprüfen. Bei einem Streit hilft oft ein echtes Gespräch mehr als noch eine weitere KI-Antwort.',
      ),
      rc('d', 'Sofort den Kontakt zu allen abbrechen.',
        'Eine KI kann Möglichkeiten nennen. Ob sie stimmen, muss man aber überprüfen. Bei einem Streit hilft oft ein echtes Gespräch mehr als noch eine weitere KI-Antwort.',
      ),
    ],
    { topics: ['talk-act', 'reflect-understand'] },
  ),

  AR('sp0e05c04_ar_ki_beweis', 'sp0e05c04_gr_ki_beweis'),

  S('sp0e05c04_klassenchat_abends', [
    classChat('Klasse 7b'),
    divider('Abends'),
    m(ch.chioma, 'MORGEN 18 UHR AUFFÜHRUNG 🎄', '20:14'),
    m(ch.lisa, 'Mein Outfit ist perfekt 😍', '20:15'),
    m(ch.yasmin, 'Hoffentlich auch dein Text.', '20:16'),
    m(ch.carlos, 'Technik läuft.', '20:17'),
    m(ch.aylin, 'Kulissen stehen.', '20:17'),
    m(ch.lukas, 'Texte sitzen … größtenteils.', '20:18'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// KAPITEL 5 — Weihnachten in New York
// ─────────────────────────────────────────────────────────────────────────────

const c05 = C('sp0e05c05', 4, 'Amic 5', 'Weihnachten in New York', [

  S('sp0e05c05_klassenchat_vor_aufführung', [
    classChat('Klasse 7b'),
    divider('Freitag · Der große Auftritt'),
    divider('Vor der Aufführung'),
    m(ch.chioma, 'ALLE HINTER DIE BÜHNE.', '17:35'),
    m(ch.chioma, 'In 25 Minuten geht\'s los.', '17:36'),
    m(ch.dominik, 'Ich bin bereit.', '17:36'),
    m(ch.carlos, 'Deine Mütze liegt noch im Technikraum.', '17:37'),
    m(ch.dominik, 'Ich bin fast bereit.', '17:37'),
    m(ch.emma, 'Ich bin irgendwie nervös.', '17:38'),
    m(ch.chioma, 'Ich auch.', '17:38'),
    m(ch.emma, 'Du?', '17:39'),
    m(ch.chioma, 'Natürlich.', '17:39'),
    m(ch.chioma, 'Ich hab seit heute Morgen dreimal den Ablauf kontrolliert.', '17:40'),
    m(ch.lukas, 'Eher sechsmal.', '17:40'),
    m(ch.chioma, 'Danke Lukas.', '17:41'),
    sysMsg('KEVIN BETRITT DAS GRAND HOTEL'),
  ]),

  S('sp0e05c05_klassenchat_nach_aufführung', [
    classChat('Klasse 7b'),
    divider('Nach der Aufführung'),
    m(ch.dominik, 'LEUTE', '19:21'),
    m(ch.dominik, 'WIR WAREN LEGENDÄR', '19:21'),
    m(ch.mia, 'Du hast fast den Weihnachtsbaum umgerannt.', '19:22'),
    m(ch.dominik, 'ACTION', '19:22'),
    m(ch.lukas, 'Und deinen Text vergessen.', '19:23'),
    m(ch.dominik, 'IMPROVISATION', '19:24'),
    m(ch.yasmin, 'Meine Mutter hat Tränen gelacht.', '19:25'),
    m(ch.lisa, 'Meine auch.', '19:25'),
    m(ch.finn, 'meine großeltern sitzen in der ersten reihe 😊', '19:26'),
    m(ch.chioma, 'Das war richtig schön.', '19:27'),
    m(ch.carlos, 'Vor allem die Szene im Park.', '19:28'),
    sysImg(B('sp0e05c05_01-512.webp')),
    m(ch.emma, 'Echt?', '19:29'),
    m(ch.carlos, 'Ja.', '19:30'),
    m(ch.lukas, 'War auch die einzige Szene, in der Dominik mal still war.', '19:30'),
    m(ch.emma, 'Danke 😊', '19:31'),
  ]),

  S('sp0e05c05_privat_finn_mia', [
    privateChat('Finn', 'Mia'),
    m(ch.finn, 'wo bist du?', '19:42'),
    m(ch.mia, 'Hinter der Bühne. Warum?', '19:43'),
    m(ch.finn, 'komm mal kurz zum seiteneingang.', '19:44'),
    m(ch.mia, 'Klingt verdächtig.', '19:45'),
    m(ch.finn, 'hab eine überraschung für dich', '19:46'),
    m(ch.mia, 'Hoffentlich keine Weihnachtsdeko', '19:47'),
    m(ch.finn, 'versprochen. kommst du?', '19:47'),
    divider('Einige Minuten später'),
    m(ch.mia, 'Also.', '19:54'),
    m(ch.finn, 'also? 😏', '19:55'),
    m(ch.mia, 'Damit hab ich jetzt nicht gerechnet.', '19:56'),
    m(ch.finn, 'war der kuss okay?', '19:57'),
    m(ch.mia, 'Hm.', '19:57'),
    m(ch.finn, 'hm???', '19:58'),
    m(ch.mia, 'Müssen wir wohl wiederholen.', '19:59'),
    m(ch.finn, 'bin dabei', '20:00'),
    sysImg(B('sp0e05c05_02-512.webp')),
  ]),

  S('sp0e05c05_kiki_emma_abschluss', [
    divider('Einblick: Emma ↔ KIKI'),
    privateChat('Emma', 'KIKI'),
    m(kiki, 'Hey Emma! Wie war eure Aufführung?', '20:06'),
    m(ch.emma, 'Richtig gut.\nSogar Dominik war mal kurz still 😂', '20:07'),
    m(kiki, 'Das klingt nach einem schönen Abend! Hast du dich auf der Bühne wohlgefühlt?', '20:08'),
    m(ch.emma, 'Ja.\nIch war erst total nervös.\nAber dann hat alles geklappt.', '20:10'),
    m(kiki, 'Das klingt, als wäre es ein richtig schöner Abend gewesen! Was war für dich der beste Moment?', '20:12'),
    m(ch.emma, 'Später vielleicht. Mia wartet schon auf mich.', '20:14'),
  ]),

  S('sp0e05c05_switch_amy', [
    amyChat(),
  ]),

  MIT('sp0e05c05_mit_ki_lernen',
    'Emma hat in dieser Woche einiges über KI-Chats gelernt.\nWas davon findest du wichtig?',
    'responsibility',
    'rules_consequences',
    [
      opt('a', 'Eine KI kann helfen, Gedanken zu sortieren.', 1),
      opt('b', 'Wenn die KI mir recht gibt, stimmt meine Vermutung bestimmt.', 0),
      opt('c', 'Private Daten, Fotos und fremde Nachrichten sollte ich schützen.', 1),
      opt('d', 'Bei wichtigen Fragen lohnt es sich, Antworten zu überprüfen.', 1),
      opt('e', 'Wenn mich etwas belastet, sollte ich auch mit einem Menschen sprechen, dem ich vertraue.', 1),
      opt('f', 'Eine KI weiß immer, was andere über mich denken.', 0),
      opt('g', 'Ich kann eine KI bitten, mir andere mögliche Erklärungen zu zeigen, statt mich nur zu bestätigen.', 1),
    ],
    {
      minSelections: 1,
      maxSelections: 7,
      helperText: 'Wähle alles aus, was du wichtig findest.',
      topics: ['reflect-understand'],
    },
  ),

  AF('sp0e05c05_af_ki_lernen', 'sp0e05c05_mit_ki_lernen'),

  S('sp0e05c05_amy_tipp_ki_lernen', [
    m(ch.amy, '💡 KI kann ein tolles Werkzeug sein – zum Fragenstellen und Ideenfinden. Wichtig ist, dass du selbst mitdenkst, auf deine Privatsphäre achtest und echte Menschen nicht aus dem Blick verlierst.'),
  ]),

  CH('sp0e05c05_challenge_sag_jemandem',
    '💜 Sag jemandem, was du an ihm oder ihr gut findest.',
  ),

  S('sp0e05c05_carlos_artikel', [
    privateChat('Carlos', 'Du'),
    m(ch.carlos, 'Hier ist noch der Artikel aus unserer Schülerzeitung über die Aufführung. Von Jonas!', '20:21'),
    bonusLink('article-jonas-weihnachtschaos', 'Schülerzeitung: Weihnachtschaos in New York', '/newspaper/article-jonas-weihnachtschaos', 'Artikel öffnen →'),
  ]),

]);

// ─────────────────────────────────────────────────────────────────────────────
// EPISODE
// ─────────────────────────────────────────────────────────────────────────────

const sp0e05De: StoryEpisodeV02 = {
  id: 'sp0e05',
  seasonId: 'sp',
  episodeId: 'sp0e05',
  courseId: 'sp0e05',
  chapters: [c01, c02, c03, c04, c05],
};

export default sp0e05De;
