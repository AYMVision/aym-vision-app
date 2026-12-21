// src/legal/agbContent.ts
// Allgemeine Nutzungsbedingungen – Endfassung der Anwältin vom 18.12.2026
// (Datei „Nutzungsbedingungen_AMY-SURFWING_Endfassung_2026-12-18.pdf“).
// WORTGETREU übernommen – Text nur nach Rücksprache mit der Anwältin ändern.
// Bei einer neuen Fassung: AGB_STAND und AGB_VERSION anpassen.

export const AGB_STAND = '18. Dezember 2026';
export const AGB_VERSION = '2026-12-18';

export type AgbBlock =
  | { kind: 'p'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'heading'; text: string }
  | { kind: 'form'; lines: string[] };

export type AgbClause = { num: string; blocks: AgbBlock[] };
export type AgbSection = { num: string; title: string; clauses: AgbClause[] };

const p = (text: string): AgbBlock => ({ kind: 'p', text });
const ul = (...items: string[]): AgbBlock => ({ kind: 'bullets', items });
const h = (text: string): AgbBlock => ({ kind: 'heading', text });

export const AGB_SECTIONS: AgbSection[] = [
  {
    num: '1',
    title: 'Geltungsbereich',
    clauses: [
      { num: '1.1', blocks: [p('Diese Allgemeinen Nutzungsbedingungen („AGB“) gelten für den Erwerb durch Sie („Sie“, „Ihnen“, „Kunde“) und die Nutzung durch ein Kind ab neun (9) Jahren oder durch Sie selbst der von der AYM VISION GmbH, Schmiedeberg 15, 38551 Ribbesbüttel, vertreten durch die Geschäftsführerin Ann-Sofie Höbrink, E-Mail: hello@amysurfwing.de, Telefon: 015771496369, Registergericht: Amtsgericht Hildesheim, HRB 211029 („AYM“ oder „wir“, „uns“) unter https://www.amysurfwing.de/ angebotenen digitalen Lerninhalte unter der Bezeichnung „AMY SURFWING“ (jeweils „Lerninhalt“ oder „AMY SURFWING“). Diese AGB gelten auch für volljährige Personen, die einen von einem Dritten erworbenen Staffel-Code einlösen und den Verwaltungsbereich einrichten; für diese Personen gilt „Sie“ entsprechend (vgl. Ziffer 7.8).')] },
      { num: '1.2', blocks: [p('Vertragssprache ist Deutsch.')] },
      { num: '1.3', blocks: [p('Abweichende Allgemeine Geschäftsbedingungen des Kunden erkennt AYM nicht an, es sei denn, AYM hat ihrer Geltung ausdrücklich in Textform zugestimmt.')] },
      { num: '1.4', blocks: [p('Wie wir personenbezogene Daten verarbeiten, erläutern unsere Datenschutzhinweise für Sorgeberechtigte in der Anwendung und die Datenschutzerklärung unserer Website. Mit der Zustimmung zu diesen AGB erteilen Sie keine Einwilligung in eine Datenverarbeitung. Setzt eine Verarbeitung eine Einwilligung voraus, fragen wir sie gesondert ab.')] },
    ],
  },
  {
    num: '2',
    title: 'Leistungsumfang',
    clauses: [
      { num: '2.1', blocks: [p('AMY SURFWING ist eine interaktive Chat-Serie für Kinder ab neun (9) Jahren, die den bewussten Umgang mit digitalen Medien fördern soll. Einen bestimmten Lern-, Schul-, oder Prüfungserfolg sagt AYM nicht zu.')] },
      { num: '2.2', blocks: [p('Die Lerninhalte werden in einzelnen Staffeln angeboten (jeweils eine „Staffel“). Jede Staffel ist ein eigenständiges digitales Inhaltspaket mit vorab festgelegten Geschichten, Dialogen und Reflexionsfragen.')] },
      { num: '2.3', blocks: [p('Jede Staffel besteht aus mehreren Episoden, die in einzelne Kapitel (jeweils ein „Amic“) unterteilt sind. Die Amics werden nacheinander in dem Rhythmus freigeschaltet, der sich aus der Produktbeschreibung auf https://www.amysurfwing.de/ oder – bei Organisationen – aus der gewählten Lizenzkategorie bzw. der jeweiligen Vereinbarung ergibt, sofern das vorherige Amic abgeschlossen ist.')] },
      { num: '2.4', blocks: [p('Ab der Freischaltung eines Amics kann dieses erstmals gespielt werden. Ausgelassene Tage führen zu keinem Verlust von Amics. Das nächste Amic bleibt verfügbar, bis es gespielt wird. Nach dem letzten Amic bleibt die Staffel nach Maßgabe der Ziffern 5 und 8.5 weiterhin nutzbar. Abgeschlossene Amics können beliebig oft und ohne Tagesbegrenzung erneut gespielt werden.')] },
      { num: '2.5', blocks: [p('Zusätzlich können wir weitere Nebenfunktionen anbieten, die den Lernerfolg Ihres Kindes unterstützen sollen, wie Coins zur Freischaltung kosmetischer Inhalte, z.B. Hintergründe, Gegenstände und Effekte („Skins“), ein Tagebuch zur Selbstreflexion, (saisonale) Aktionen und Bonuswelten mit beispielsweise Schülerzeitung, Freundebuch und Lexikon („Nebenfunktionen“). Coins können weder gekauft noch in Geld umgetauscht, ausgezahlt oder übertragen werden. Coins sind nur beim ersten Durchlauf eines Amics erhältlich. Das Tagebuch stellen wir als Nebenfunktion ohne gesondertes Zusatzentgelt im Rahmen der erworbenen Staffel zur Verfügung.')] },
      { num: '2.6', blocks: [p('Ein Anspruch auf bestimmte einzelne Gegenstände oder auf künftige zusätzliche Inhalte besteht nur, soweit wir diese ausdrücklich zugesagt haben. Für Änderungen von Nebenfunktionen, die Teil der vereinbarten Produktbeschreibung sind, gelten die Ziffern 8.3 und 8.4. Freiwillige saisonale Aktionen außerhalb der Produktbeschreibung können wir nach Ablauf des bei Beginn der Aktion angegebenen Aktionszeitraums beenden.')] },
      { num: '2.7', blocks: [p('Zur Unterstützung der Reflexionsmomente innerhalb der Amics kommt die digitale Figur „Amy“ zum Einsatz. Hierbei werden die Eingaben des Kindes auf dem Gerät ausgewertet und aus einem festen Bestand von AYM vorab formulierter Texte ein passender Reflexionsimpuls ausgewählt. Dafür läuft ein KI-Modell ausschließlich lokal auf dem verwendeten Endgerät. Es generiert keine freien Texte, nimmt keine psychologische oder pädagogische Bewertung des Kindes vor und übermittelt keine Texteingaben an Server von AYM oder Dritter. Im Verwaltungsbereich können Sie jederzeit zwischen den Modi „On“ (aktiv), „Auto“ (aktiv bei ausreichender Geräteleistung) und „Off“ (deaktiviert) wählen. Auch im deaktivierten Modus ist die Staffel vollständig spiel- und nutzbar.')] },
      { num: '2.8', blocks: [p('Bezeichnung, Umfang, Preis, Freischaltung sowie spezifische Funktionen der jeweiligen Staffel ergeben sich aus der zum Zeitpunkt des Kaufs geltenden Produktbeschreibung unter https://www.amysurfwing.de/.')] },
      { num: '2.9', blocks: [p('Zur Nutzung der Staffeln dient unsere Anwendung unter https://www.amysurfwing.de/, die auf unterschiedlichen Endgeräten verwendet werden kann (Laptop, iPad, Mobiltelefon). Sie stellt die Inhalte dar, ermöglicht interaktive Nutzung und Speicherung des Fortschritts.')] },
      { num: '2.10', blocks: [p('In bestimmten Situationen zeigt die Anwendung Sicherheitshinweise und Hilfsangebote an, etwa die Telefonseelsorge oder die Nummer gegen Kummer. Je nach Situation kann sie dafür einen Lerninhalt kurz unterbrechen oder eine Eingabe durch ein Kind nicht übernehmen. Diese Hinweise ersetzen keine persönliche Begleitung, Beratung oder Notfallhilfe. Eingaben prüft die Anwendung nur dann auf Hinweise auf Belastungen, etwa auf Selbstverletzung oder Gewalt, wenn im Verwaltungsbereich eine Einwilligung dafür erteilt ist. Da die Erkennung über festgelegte Muster erfolgt und auf Eingaben in dem jeweiligen Lerninhalt beschränkt ist, können problematische Aussagen unerkannt bleiben oder unproblematische fälschlich erfasst werden. Tagebuch, Freundebuch und andere private Schreibbereiche werden bewusst nicht ausgewertet. Deren Inhalt erreicht uns nicht, sodass wir darauf auch nicht durch Sicherheitshinweise reagieren können. Einen jederzeit erreichbaren Hilfebereich mit unabhängigen Hilfsangeboten finden Sie unter https://www.amysurfwing.de/#/hilfe.')] },
      { num: '2.11', blocks: [p('Ist im Verwaltungsbereich eine Einwilligung dafür erteilt, wertet die Anwendung ausgewählte Auswahlantworten Ihres Kindes aus und zeigt das Ergebnis dort als „Entwicklungsbereiche“ an. Jeder dieser Antworten ist ein Punktwert von 0 bis 3 hinterlegt. Daraus bildet die Anwendung für vier Bereiche (Perspektivfähigkeit, Urteilsvermögen, Selbststeuerung und verantwortungsvolles Handeln) einen Durchschnitt und zeigt eine von drei Stufen an. Die Auswertung läuft nur auf dem Gerät und wird nicht an uns übermittelt. Sie ist keine psychologische Einschätzung und keine Diagnose. Sie lässt sich im Verwaltungsbereich jederzeit ausschalten, die Werte lassen sich dort löschen. Auch ohne diese Auswertung ist die Staffel vollständig nutzbar.')] },
    ],
  },
  {
    num: '3',
    title: 'Vertragsschluss',
    clauses: [
      { num: '3.1', blocks: [p('Verträge werden mit volljährigen natürlichen Personen oder mit Organisationen wie Unternehmen, selbstständig Tätigen, Schulen, Bibliotheken, Behörden und anderen Einrichtungen geschlossen („Organisationen“). Handelt eine Person für eine Organisation, muss sie zum Vertragsschluss für diese berechtigt sein. Kinder nutzen die Inhalte im Rahmen der erworbenen Nutzungsberechtigung (vgl. Ziffer 6), werden dadurch jedoch in keinem Fall selbst Vertragspartner.')] },
      { num: '3.2', blocks: [p('Eine Staffel kann direkt über unsere Website gekauft oder über einen zu erwerbenden Staffel-Code (vgl. Ziffer 7.2) erhalten werden. Die Darstellung unserer Lerninhalte und sonstigen Produkte stellt noch kein verbindliches Angebot dar.')] },
      { num: '3.3', blocks: [p('Der Kauf bezieht sich jeweils auf eine bestimmte Staffel. Später erscheinende Staffeln sind nicht enthalten und können gesondert erworben werden. Erworbene Staffeln werden in einer gemeinsamen Übersicht in unserer Anwendung auf https://www.amysurfwing.de/ angezeigt. Der Vertragsumfang erweitert sich dadurch nicht.')] },
      { num: '3.4', blocks: [p('Beim Direktkauf wählen Sie zunächst die gewünschte Staffel aus und geben an, ob Sie als Privatperson oder für eine Organisation kaufen sowie die gewünschte Zahlungsart. Vor dem Absenden der Bestellung werden Ihnen alle Angaben in einer Übersicht angezeigt, Eingabefehler können Sie dort korrigieren. Vor der Bestellung stimmen Sie diesen AGB zu. Als Verbraucher geben Sie außerdem die Erklärungen zum Beginn der Vertragserfüllung vor Ablauf der Widerrufsfrist und zum Erlöschen des Widerrufsrechts ab (Ziffer 11.1). Mit einem Klick auf die Schaltfläche „Zahlungspflichtig bestellen“ geben Sie ein verbindliches Angebot an AYM zum Abschluss eines Vertrags über die jeweilige Staffel ab. Danach leiten wir Sie zur Zahlung an unseren Zahlungsdienstleister weiter (Ziffer 7.3). Dort bestätigen Sie als Verbraucher die Erklärungen zum Widerrufsrecht noch einmal. Außerdem geben Sie dort die E-Mail-Adresse an, an die wir die Vertragsbestätigung senden. Die Vertragsbestätigung enthält den Inhalt des Vertrags, Ihre Erklärungen zum Beginn der Vertragserfüllung und zum Widerrufsrecht sowie diese AGB und die Widerrufsbelehrung. Der Vertrag kommt zustande, sobald wir Ihnen die Vertragsbestätigung per E-Mail übermitteln oder die Staffel bzw. den Staffel-Code für Sie bereitstellen, je nachdem, was zuerst eintritt (Zeitpunkt des Vertragsschlusses).')] },
      { num: '3.5', blocks: [p('Der Vertragstext Ihres Vertrags über die Staffel wird bei AYM gespeichert und Ihnen mit der Vertragsbestätigung per E-Mail übersandt. Online kann er nach Abschluss des Vertrags nicht abgerufen werden. Diese AGB können jedoch in ihrer jeweils aktuellen Fassung unter https://www.amysurfwing.de/#/agb jederzeit abgerufen und gespeichert werden.')] },
      { num: '3.6', blocks: [p('Staffel-Codes können auch auf Rechnung oder über Vertriebspartner erworben werden. In diesem Fall kommt der Vertrag mit unserer ausdrücklichen Bestätigung oder der Bereitstellung der Staffel-Codes zustande. Kaufen Sie einen Staffel-Code bei einem Vertriebspartner, der ihn im eigenen Namen verkauft, ist dieser Ihr Vertragspartner für den Kauf.')] },
    ],
  },
  {
    num: '4',
    title: 'Verwaltungsbereich',
    clauses: [
      { num: '4.1', blocks: [p('Bei der Einrichtung von AMY SURFWING legen Sie als Vertragspartner bzw. als einlösende volljährige Person einen geschützten Verwaltungsbereich („Verwaltungsbereich“) an. Dort lassen sich Einstellungen ändern, Einwilligungen erteilen und widerrufen, die Wiederherstellungs-Wörter (wie in Ziffer 5.5 definiert) anzeigen, Sicherungen erstellen und die Reflexionsfunktionen steuern. Einwilligungen für ein Kind unter 16 Jahren erteilt eine sorgeberechtigte Person.')] },
      { num: '4.2', blocks: [p('Geschützt wird der Verwaltungsbereich durch ein persönliches Passwort. Sie sind verpflichtet, das Passwort geheim zu halten und den Zugang zu Ihrem Verwaltungsbereich sorgfältig gegen den Zugriff durch Dritte zu sichern.')] },
      { num: '4.3', blocks: [p('Die Begleitung des Kindes bei der Nutzung liegt bei Ihnen. Sie entscheiden insbesondere, ob das Kind die Anwendung allein nutzt und welche Einstellungen gelten.')] },
      { num: '4.4', blocks: [p('Ihr Kind hat zusätzlich die Möglichkeit, persönliche Bereiche wie das Tagebuch mit einer vom Kind festzulegenden PIN gegen andere Personen abzusichern. Diese PIN können Sie im Verwaltungsbereich einsehen und zurücksetzen. Auf persönliche Einträge des Kindes haben wir keinen Zugriff.')] },
    ],
  },
  {
    num: '5',
    title: 'Bereitstellung und Nutzung einer Staffel',
    clauses: [
      { num: '5.1', blocks: [p('Nach dem Kauf oder der Einlösung eines Staffel-Codes stellen wir die Staffel auf dem verwendeten Gerät bereit. Antworten und eigene Texte Ihres Kindes werden bei uns nicht gespeichert. Im Backend werden die Kaufberechtigung, der Geschichtenfortschritt und die Meldungen über abgeschlossene Episoden pseudonym hinterlegt (vgl. Ziffer 5.5). Geschichten und Reflexionsfragen werden dabei unmittelbar auf dem Gerät gespeichert. Bilder, Audiodateien und Bonusinhalte lädt die Anwendung beim erstmaligen Aufruf des jeweiligen Kapitels. Diese sind anschließend lokal gespeichert. Welche Daten wir darüber hinaus verarbeiten, etwa beim Kauf, erläutern unsere Datenschutzhinweise (Ziffer 1.4).')] },
      { num: '5.2', blocks: [p('Die Nutzung der Lerninhalte setzt ein geeignetes Endgerät mit bestimmten technischen Mindestvoraussetzungen voraus (z.B. aktuelle Version des Betriebssystems, freier Speicherplatz, zeitweise aktive Internetverbindung, vgl. Ziffer 5.4). Die jeweiligen Mindestvoraussetzungen geben wir vor Vertragsschluss in der Produktbeschreibung an. Bitte prüfen Sie vor dem Kauf, ob Ihr Gerät diese Anforderungen erfüllt. Die Herstellung dieser technischen Voraussetzungen sowie potenzielle Kosten für die Datenübertragung des Internetanbieters sind von Ihnen zu tragen.')] },
      { num: '5.3', blocks: [p('Darstellungsqualität und Ladezeiten können je nach Gerät und Verbindung variieren. Insbesondere die lokale Reflexionsfunktion kann auf älteren Geräten langsamer reagieren.')] },
      { num: '5.4', blocks: [p('Bereits geladene Inhalte stehen auch ohne Internetverbindung zur Verfügung. Je nach Gerät, Browser und Betriebssystem können lokal gespeicherte Daten, Bilder und Audiodateien automatisch vom Gerät entfernt werden, etwa wenn die Anwendung einige Zeit nicht genutzt wird. Auf iOS-Geräten kann dies bereits nach wenigen Tagen geschehen. Bilder und Audiodateien werden in diesem Fall beim nächsten Aufruf mit einer Internetverbindung erneut geladen. Sonstige lokal gespeicherte Daten, etwa Spielfortschritt, Einstellungen und Tagebucheinträge, werden dagegen nicht automatisch wiederhergestellt. Für sie gelten die Ziffern 5.5-5.9. Wir empfehlen Ihnen, regelmäßig eine Sicherung im Verwaltungsbereich zu erstellen. Eine Internetverbindung ist darüber hinaus erforderlich für den Kauf und die Einlösung von Staffel-Codes, das erstmalige Spielen eines Amics, Aktualisierungen, die Fortschrittssicherung und die Einrichtung auf einem neuen Gerät.')] },
      { num: '5.5', blocks: [p('Bei der Einrichtung Ihres Verwaltungsbereichs erhalten Sie 24 englische Wiederherstellungs-Wörter, die wie ein kryptografischer Schlüssel funktionieren („Wiederherstellungs-Wörter“). Sie dienen (i) der Wiederherstellung Ihrer Kaufberechtigung und (ii) des zuletzt im Backend gesicherten Geschichtenfortschritts sowie (iii) der Verschlüsselung und Entschlüsselung der Sicherungsdatei nach Ziffer 5.6. Außerdem können Sie mit ihnen das Passwort für den Verwaltungsbereich zurücksetzen. Mit den Wiederherstellungs-Wörtern allein lassen sich auf einem neuen Gerät die Kaufberechtigung und der zuletzt gesicherte Geschichtenfortschritt wiederherstellen, nicht jedoch die nur lokal gespeicherten Daten nach Ziffer 5.6. Die Wörter sollten Sie daher außerhalb des Geräts sicher aufbewahren und an niemanden weitergeben, auch nicht an uns.')] },
      { num: '5.6', blocks: [p('Für zuletzt lokal gespeicherte Daten stehen zwei weitere Werkzeuge zur Verfügung: (i) der unverschlüsselte Spielstand-Link, der auch schon vor einem Kauf genutzt werden kann und über den Avatar, Toneinstellung, Coins, mit Coins erworbene Gegenstände und Ausrüstung, abgeschlossene Kapitel und Episoden, die aktuelle Stelle in der Geschichte, Sticker, Abzeichen, Themenpunkte, erledigte Challenges sowie gesehene Themen und Sticker auf ein anderes Gerät übertragen werden können; sowie (ii) eine verschlüsselte Sicherungsdatei, die Sie im Verwaltungsbereich erstellen und die sämtliche Daten einschließlich Tagebuch und Chatverläufen in verschlüsselter Form enthält. Der Spielstand-Link enthält außerdem das Datum seiner Erstellung. Namen, Chatverläufe, eigene Texte und Antworten Ihres Kindes und die Wiederherstellungs-Wörter enthält er nicht.')] },
      { num: '5.7', blocks: [p('Die Sicherungsdatei nach Ziffer 5.6 ist mit den Wiederherstellungs-Wörtern verschlüsselt. Zur Wiederherstellung werden daher stets die Datei und die Wiederherstellungs-Wörter benötigt. Der Spielstand-Link ist nicht verschlüsselt. Jede Person, die ihn erhält, kann den Inhalt lesen und auf ein Gerät übertragen. Teilen Sie ihn deshalb nicht öffentlich und nutzen Sie ihn nur, um den Spielstand auf ein eigenes Gerät zu übertragen.')] },
      { num: '5.8', blocks: [p('Spätere Änderungen an Ihren Daten werden erst mit einer neuen Sicherung erfasst. Erstellung, Aktualisierung und sichere Aufbewahrung der Sicherungen liegen bei Ihnen.')] },
      { num: '5.9', blocks: [p('Ohne die in Ziffern 5.5 und 5.6 beschriebene Sicherung können lokal gespeicherte Inhalte verloren gehen, etwa bei Verlust oder Zurücksetzen des Geräts oder beim Löschen von Browser- bzw. App-Daten. Kaufberechtigung und gesicherter Geschichtenfortschritt bleiben über die Wiederherstellungs-Wörter wiederherstellbar, solange sie nach Ziffer 8.5 auf unserem Server gespeichert sind. Sind auch die Wörter verloren, ist eine Wiederherstellung technisch ausgeschlossen.')] },
      { num: '5.10', blocks: [p('Für Fehler unserer Speicher-, Export-, Import- und Wiederherstellungsfunktionen und für Sicherheitsmängel haften wir nach den Ziffern 9 und 10 dieser AGB.')] },
    ],
  },
  {
    num: '6',
    title: 'Nutzungsrechte und Pflichten von Kunden',
    clauses: [
      {
        num: '6.1',
        blocks: [
          p('Lerninhalte und deren Geschichten, Figuren, Texte, Bilder, Musik, Audiodateien, Software sowie Gestaltung und Erscheinungsbild von AMY SURFWING sind urheberrechtlich geschützt. Die Rechte liegen bei uns oder unseren Lizenzgebern. Für die erworbene Staffel räumen wir Ihnen nach Maßgabe dieser AGB und vorbehaltlich der Einhaltung der darin enthaltenen Bestimmungen ein Nutzungsrecht ein, das'),
          ul(
            'einfach ist, sodass wir vergleichbare Rechte auch anderen einräumen können;',
            'auf private Zwecke beschränkt ist, sofern Sie Privatperson sind. Für Organisationen gilt Ziffer 6.2;',
            'sofern Sie Privatperson sind, an die Nutzung durch das begünstigte Kind oder, wenn Sie die Staffel für sich selbst einrichten, durch Sie gebunden ist und darüber hinaus weder übertragen noch unterlizenziert werden darf. Unberührt hiervon bleibt die Möglichkeit, einen Gerätewechsel des zum Zeitpunkt des Vertragsschlusses festgelegten Endgeräts vorzunehmen. Die Weitergabe noch nicht eingelöster Staffel-Codes nach Ziffer 7.7 bleibt zulässig. Für Organisationen gilt Ziffer 6.2;',
            'zweckgebunden ist, also nur die in diesen AGB beschriebene Nutzung erlaubt;',
            'soweit Ziffer 6.2 für Organisationen nichts Abweichendes regelt, zeitlich unbefristet gilt und durch den Freischaltungsrhythmus nicht begrenzt wird, wobei für servergebundene Funktionen Ziffer 8.5 gilt;',
            'territorial beschränkt ist auf die Bundesrepublik Deutschland, wobei eine vorübergehende Nutzung im Ausland (z. B. auf Reisen) zulässig bleibt.',
          ),
        ],
      },
      {
        num: '6.2',
        blocks: [
          p('Für Organisationen richtet sich die eingeräumte und erlaubte Nutzung nach der gewählten Lizenzkategorie und der jeweiligen Bestellung:'),
          ul(
            'Sammelkontingente: Die Lizenz umfasst die vereinbarte Anzahl an Staffel-Codes. Jeder Staffel-Code ermöglicht einem einzelnen Kind die Nutzung und darf nur an die Eltern oder andere Erwachsene, die die Staffel für ein Kind einrichten, weitergegeben werden. Richtet die Organisation die Anwendung selbst für Kinder ein und verarbeiten wir dabei personenbezogene Daten in ihrem Auftrag, schließen wir mit ihr vorher einen Vertrag nach Art. 28 DSGVO;',
            'Pädagogen- und Unterrichtslizenz: Die Lizenz berechtigt eine namentlich benannte pädagogische Fachkraft für die Dauer von zwölf (12) Kalendermonaten ab Bereitstellung des Zugangs alle Inhalte der Staffel mit wöchentlichem Freischaltungsrhythmus zu nutzen und im Unterricht der Einrichtung vor der jeweiligen Lerngruppe zu zeigen, auch per Projektion. Der Zugang ist persönlich und darf nicht an andere pädagogische Fachkräfte weitergegeben werden. Für jede weitere pädagogische Fachkraft ist eine eigene Lizenz erforderlich. Ein Lernfortschritt wird nicht gespeichert, individuelle Lizenzen für Schülerinnen und Schüler sind nicht enthalten. Mit Ablauf der Lizenzdauer endet das Nutzungsrecht. Ziffer 8.5 verlängert die Lizenzdauer nicht;',
            'Sponsorenkontingente: Sponsoren dürfen die erworbenen Staffel-Codes unentgeltlich an den zuvor mit uns vereinbarten Empfängerkreis weitergeben. Ein Zugriff auf Fortschritt oder Inhalte der Kinder ist damit nicht verbunden;',
            'Buchhandel und Vertrieb: Der Weiterverkauf von Staffel-Codes setzt eine gesonderte Vereinbarung mit uns voraus.',
          ),
          p('Eine Erhöhung der Nutzerzahl oder ein Wechsel der Lizenzkategorie bedarf einer gesonderten Vereinbarung. Die Nutzung weiterer Geräte oder die Weitergabe von Wiederherstellungs-Wörtern erweitert die Lizenz nicht.'),
        ],
      },
      {
        num: '6.3',
        blocks: [
          p('Ohne unsere ausdrückliche Zustimmung ist es weder Privatpersonen noch Organisationen gestattet, insbesondere'),
          ul(
            'die Lerninhalte über die bestimmungsgemäße Nutzung hinaus zu kopieren, herunterzuladen, zu vervielfältigen, zu verbreiten oder öffentlich zugänglich zu machen, etwa im Internet, in sozialen Netzwerken oder bei öffentlichen Vorführungen, soweit dies nicht nach Ziffer 6.2 ausdrücklich gestattet ist;',
            'die Lerninhalte zu bearbeiten, umzugestalten oder für eigene Lernangebote zu verwenden;',
            'die Lerninhalte zu verkaufen, zu vermieten oder auf andere Weise kommerziell zu verwerten;',
            'Urheber-, Marken- oder sonstige Kennzeichnungen zu entfernen oder unkenntlich zu machen;',
            'die Lerninhalte für Training, Entwicklung oder Verbesserung von KI-Modellen oder -Systemen oder für Text und Data Mining im Sinne von § 44b UrhG zu verwenden, soweit dies nicht gesetzlich ausdrücklich erlaubt ist; AYM behält sich die Nutzung der Lerninhalte hierfür ausdrücklich vor (§ 44b Abs. 3 UrhG);',
            'die Anwendung missbräuchlich zu nutzen, insbesondere durch das Einschleusen von Schadcode, automatisiertes Scraping oder den Versuch, die Sicherheits- und Erkennungsmechanismen der Anwendung zu umgehen (Prompt Injection).',
          ),
        ],
      },
      { num: '6.4', blocks: [p('Gesetzlich zulässige Nutzungen (insbesondere nach den §§ 44a ff., 60a ff., 69d und 69e UrhG) bleiben unberührt. Dazu zählen insbesondere die Anfertigung einer erforderlichen Sicherungskopie und Handlungen zur Herstellung der Interoperabilität in den gesetzlich zulässigen Grenzen.')] },
      { num: '6.5', blocks: [p('Die Rechte an eigenen Eingaben des Kindes („User Generated Content“), insbesondere eigene Geschichten, Tagebucheinträge und sonstige eigenständig verfasste Texte verbleiben beim Kind auf dem von ihm verwendeten Endgerät. Wir speichern User Generated Content nicht, veröffentlichen diesen nicht und nutzen ihn auch nicht in sonstiger Weise. Bei der Erstellung einer Sicherungsdatei werden Inhalte inklusive User Generated Content ausschließlich verschlüsselt und zum Zweck der Übertragung verarbeitet. Wird eine Geschichte aus dem Studio per Link oder QR-Code geteilt, steht sie unverschlüsselt im Link. Jede Person mit dem Link kann sie lesen.')] },
      { num: '6.6', blocks: [p('Dem Kunden, unabhängig ob Privatperson oder Organisation, sind jegliche Aktivitäten im Zusammenhang mit den Lerninhalten untersagt, die gegen geltendes Recht verstoßen, Rechte Dritter verletzen oder gegen die Grundsätze des Jugendschutzes verstoßen. Bitte weisen Sie das Kind altersgerecht auf einen ordnungsgemäßen Umgang mit der Anwendung hin.')] },
    ],
  },
  {
    num: '7',
    title: 'Preise, Zahlung, Rechnungsstellung',
    clauses: [
      { num: '7.1', blocks: [p('Für jede Staffel ist ein einmaliger Preis zu entrichten, welcher in der jeweiligen Produktbeschreibung auf https://www.amysurfwing.de/ oder – bei Bestellungen durch Organisationen – in unserer jeweiligen Bestellbestätigung ausgewiesen ist. Maßgeblich ist der bei Vertragsschluss angegebene Preis. Gegenüber Verbrauchern verstehen sich sämtliche Preisangaben als Gesamtpreise einschließlich der jeweils geltenden gesetzlichen Umsatzsteuer, gegenüber Organisationen verstehen sich gesondert ausgewiesene Preise im Zweifel als Nettopreise zuzüglich der jeweils geltenden gesetzlichen Umsatzsteuer.')] },
      { num: '7.2', blocks: [p('Der Preis kann entweder über die Zahlung eines Entgelts auf unserer Anwendung entrichtet werden, oder über den Erwerb eines Staffel-Codes, der dann in unserer Anwendung eingegeben werden kann („Staffel-Code“). Ein Staffel-Code berechtigt zur Einlösung der darauf bezeichneten Staffel im Umfang der jeweiligen Lizenz. Staffel-Codes können innerhalb der gesetzlichen Verjährungsfrist eingelöst werden, also mindestens bis zum Ende des dritten Kalenderjahres nach dem Jahr des Vertragsschlusses. Für die Nutzung nach der Einlösung gelten die Ziffern 6.1 und 6.2. Eingelöst wird der Staffel-Code durch Eingabe in der Anwendung oder durch Scannen des zugehörigen QR-Codes. Da der Staffel-Code dabei online geprüft wird, ist eine Internetverbindung erforderlich (vgl. Ziffer 5.4).')] },
      { num: '7.3', blocks: [p('Die für Sie zutreffenden Zahlungsmodalitäten richten sich nach Ihrer Wahl der verfügbaren Zahlungsmittel wie im Bestellprozess angezeigt. Online-Zahlungen und die entsprechende Rechnungsstellung wickelt unser Zahlungsdienstleister Stripe (Stripe Payments Europe, Limited, Dublin, Irland, und mit ihr verbundene Unternehmen) ab. Ihre Zahlungsdaten erhalten wir dabei nicht.')] },
      { num: '7.4', blocks: [p('Der zu entrichtende Preis ist mit Vertragsschluss fällig. Beim Direktkauf zahlen Sie bereits im Bestellvorgang (Ziffer 3.4). Kommt kein Vertrag zustande, erstatten wir Ihnen die Zahlung unverzüglich. Für Rechnungskäufe gilt das vereinbarte Zahlungsziel, andernfalls eine Frist von vierzehn (14) Kalendertagen ab Zugang der Rechnung, die wir Ihnen per E-Mail zusenden.')] },
      { num: '7.5', blocks: [p('Innerhalb AMY SURFWING sind neben dem Kauf von Staffeln nach Ziffer 3.4 keine Käufe möglich. Die dort erspielten Coins (Ziffer 2.5) stellen kein Zahlungsmittel dar und können nur für in Ziffer 2.5 genannte Skins innerhalb AMY SURFWING ausgegeben werden.')] },
      { num: '7.6', blocks: [p('Ein Staffel-Code nach Ziffer 7.2 kann nur einmal eingelöst werden und wird dabei einer Geräteidentität zugeordnet. Für einen späteren Gerätewechsel steht die Wiederherstellung nach Ziffer 5.5 f. dieser AGB zur Verfügung. Eine zusätzliche Lizenz, etwa für ein weiteres Kind, ergibt sich aus dem Staffel-Code nicht.')] },
      { num: '7.7', blocks: [p('Noch nicht eingelöste Staffel-Codes dürfen an eine erwachsene Person weitergegeben werden, die die Staffel für ein Kind oder für sich selbst einrichtet. Bis zur Weitergabe sind sie vor dem Zugriff Unbefugter zu schützen. Der gewerbliche Weiterverkauf von Staffel-Codes setzt eine gesonderte Vereinbarung mit uns voraus.')] },
      { num: '7.8', blocks: [p('Die Weitergabe eines bei uns gekauften Staffel-Codes ändert nichts daran, dass der ursprüngliche Käufer unser Vertragspartner hinsichtlich dieses Kaufvertrags bleibt. Die einlösende Person darf den Verwaltungsbereich (Ziffer 4) für sich einrichten und erhält für das begünstigte Kind die Nutzungsrechte nach Ziffer 6, und zwar im Wege eines Vertrags zugunsten Dritter (§ 328 BGB). Die Einlösung des Staffel-Codes setzt voraus, dass die einlösende Person diesen AGB in der Anwendung zustimmt; die AGB werden ihr hierfür zugänglich gemacht.')] },
    ],
  },
  {
    num: '8',
    title: 'Aktualisierungen, Änderungen und Bereitstellungszeitraum',
    clauses: [
      { num: '8.1', blocks: [p('Damit AMY SURFWING sicher und funktionsfähig bleibt, stellen wir während des maßgeblichen Zeitraums nach § 327f Abs. 1 BGB Aktualisierungen einschließlich Sicherheitsaktualisierungen bereit, etwa zur Behebung von Fehlern und Sicherheitslücken oder zur Anpassung an neue Geräte, Betriebssysteme und Browser. Über verfügbare Aktualisierungen informieren wir in der Anwendung.')] },
      { num: '8.2', blocks: [p('Für einen Mangel, der allein auf einer nicht innerhalb angemessener Frist installierten Aktualisierung beruht, haften wir nicht, sofern wir über die Aktualisierung und die Folgen ihrer Nichtinstallation informiert haben und die Installationsanleitung nicht fehlerhaft war.')] },
      { num: '8.3', blocks: [p('Über erforderliche Aktualisierungen hinaus können wir die Anwendung oder eine Staffel ändern, wenn hierfür ein triftiger Grund vorliegt und Ihnen hierdurch keine zusätzlichen Kosten entstehen. Wir tun dies, um die Konformität der Lerninhalte aufrechtzuerhalten oder aus anderen wichtigen betrieblichen Gründen, z.B., wenn technische Änderungen umgesetzt, neue Sicherheitsrisiken abgewehrt, gesetzliche Vorgaben erfüllt oder die Nutzung für Kinder sicherer oder verständlicher gestaltet werden soll. Über solche Änderungen informieren wir Sie klar und verständlich.')] },
      { num: '8.4', blocks: [p('Beeinträchtigt eine Änderung den Zugriff auf die Staffel oder deren Nutzbarkeit mehr als nur unerheblich, informieren wir Sie mindestens dreißig (30) Kalendertage im Voraus per E-Mail oder auf einem anderen dauerhaften Datenträger über Merkmale und Zeitpunkt der Änderung. Sind Sie Verbraucher, können Sie den Vertrag nach Maßgabe von § 327r Abs. 3 und 4 BGB, soweit diese Anwendung finden, innerhalb von dreißig (30) Tagen ab Zugang dieser Information oder, falls die Änderung erst später erfolgt, ab dem Zeitpunkt der Änderung unentgeltlich beenden, es sei denn, Ihnen bleiben die Zugriffsmöglichkeit auf die unveränderte Staffel und deren Nutzbarkeit ohne zusätzliche Kosten erhalten. Hierauf weisen wir Sie in der Information hin.')] },
      { num: '8.5', blocks: [p('Die Staffel selbst kann zeitlich unbefristet genutzt werden (Ziffer 6.1). Einige Funktionen sind jedoch auf unsere Server angewiesen, insbesondere die Prüfung der Kaufberechtigung auf einem neuen Gerät, das erneute Laden von Medien und die Fortschrittssicherung. Diese Serverfunktionen stellen wir mindestens drei (3) Jahre ab dem Zeitpunkt des Vertragsschlusses, bei Staffel-Codes ab deren Einlösung, bereit. Wird ein Profil 24 Monate nicht genutzt, löschen wir die Kaufberechtigung und den gesicherten Geschichtenfortschritt auf unserem Server, aber nicht vor Ablauf dieser drei Jahre. Nach dieser Löschung lässt sich die Staffel nur noch auf einem Gerät nutzen, auf dem sie bereits freigeschaltet ist. Hat der Browser die Freischaltung ohne unser Zutun auch dort entfernt (Ziffer 5.4), ist eine weitere Nutzung nicht mehr möglich. Weitergehende gesetzliche Pflichten, insbesondere zu Aktualisierungen, bleiben hiervon unberührt. Eine dauerhafte Einstellung der Serverfunktionen kündigen wir mindestens sechs (6) Monate im Voraus auf https://www.amysurfwing.de/ an. Ziffer 8.4 bleibt unberührt.')] },
    ],
  },
  {
    num: '9',
    title: 'Gewährleistung',
    clauses: [
      { num: '9.1', blocks: [p('Für unsere Leistungen unter diesen Nutzungsbedingungen gilt das jeweils anwendbare gesetzliche Mängelgewährleistungsrecht. Eine selbstständige Garantie über die gesetzliche Mängelgewährleistung hinaus übernimmt AYM nur, wenn dies ausdrücklich als Garantie bezeichnet und vereinbart wurde.')] },
      { num: '9.2', blocks: [p('Für Verträge mit Organisationen gilt – mit Ausnahme von Schadensersatzansprüchen nach Ziffer 10.1, bei arglistigem Verschweigen eines Mangels sowie in den Fällen des zwingenden Unternehmerrückgriffs nach § 327u BGB – eine Verjährungsfrist für Mängelansprüche von einem (1) Jahr ab Bereitstellung der Staffel bzw. der Staffel-Codes.')] },
    ],
  },
  {
    num: '10',
    title: 'Haftung',
    clauses: [
      { num: '10.1', blocks: [p('Wir haften unbeschränkt bei (i) Vorsatz und grober Fahrlässigkeit, (ii) für die Verletzung von Leben, Leib oder Gesundheit, (iii) nach den Vorschriften und im Umfang des Produkthaftungsgesetzes, (iv) im Umfang einer von uns übernommenen Beschaffenheitsvereinbarung oder Garantie, (v) bei Arglist sowie (vi) in sonstigen Fällen, in denen die Haftung gesetzlich zwingend vorgeschrieben ist.')] },
      { num: '10.2', blocks: [p('Bei leichter Fahrlässigkeit haften wir, außer in den Fällen der Ziffer 10.1, nur bei Verletzung wesentlicher Vertragspflichten (Kardinalpflichten), deren Erfüllung die ordnungsgemäße Durchführung des Vertrags überhaupt erst ermöglicht und auf deren Einhaltung Sie regelmäßig vertrauen dürfen, und zwar beschränkt auf den bei Vertragsschluss vorhersehbaren, vertragstypischen Schaden.')] },
      { num: '10.3', blocks: [p('Für Inhalte, die wir ohne Kauf oder Einlösung eines Staffel-Codes kostenlos bereitstellen, haften wir, außer in den Fällen der Ziffer 10.1, nur bei Vorsatz und grober Fahrlässigkeit.')] },
      { num: '10.4', blocks: [p('Die in Ziffern 10.1-10.3 genannten Haftungseinschränkungen gelten auch zugunsten unserer gesetzlichen Vertreter und Erfüllungsgehilfen, wenn Ansprüche direkt gegen diese geltend gemacht werden.')] },
      { num: '10.5', blocks: [p('Eine weitergehende Haftung ist ausgeschlossen. Gesetzlich zwingendes Verbraucherrecht bleibt hiervon unberührt.')] },
    ],
  },
  {
    num: '11',
    title: 'Widerruf',
    clauses: [
      {
        num: '11.1',
        blocks: [
          p('Für Vertragsschlüsse mit Verbrauchern gilt die folgende Widerrufsbelehrung:'),
          h('Widerrufsbelehrung'),
          h('Widerrufsrecht'),
          p('Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.'),
          p('Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.'),
          p('Um Ihr Widerrufsrecht auszuüben, müssen Sie uns, AYM VISION GmbH, Schmiedeberg 15, 38551 Ribbesbüttel, Telefon: (0157)71496369, E-Mail: hello@amysurfwing.de mittels einer eindeutigen Erklärung (z.B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist. Sie können Ihr Widerrufsrecht auch online unter https://www.amysurfwing.de/#/widerruf im Footer unter „Vertrag widerrufen“ ausüben. Wenn Sie diese Online-Funktion nutzen, übermitteln wir Ihnen auf einem dauerhaften Datenträger (z. B. durch eine E-Mail) unverzüglich eine Eingangsbestätigung mit Informationen zum Inhalt der Widerrufserklärung sowie dem Datum und der Uhrzeit ihres Eingangs.'),
          p('Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.'),
          h('Folgen des Widerrufs'),
          p('Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.'),
          h('Besondere Hinweise'),
          p('Ihr Widerrufsrecht erlischt, wenn wir mit der Vertragserfüllung begonnen haben, Sie ausdrücklich zugestimmt haben, dass wir mit der Vertragserfüllung vor Ablauf der Widerrufsfrist beginnen, Sie Ihre Kenntnis davon bestätigt haben, dass durch Ihre Zustimmung mit Beginn der Vertragserfüllung Ihr Widerrufsrecht erlischt, und wir Ihnen eine Bestätigung des Vertrags mit diesen Erklärungen per E-Mail zugesandt haben.'),
        ],
      },
      {
        num: '11.2',
        blocks: [
          p('Wenn Sie einen Vertrag innerhalb der Widerrufsfrist widerrufen möchten, können Sie dies wie oben beschrieben online tun oder beispielsweise dieses Formular ausfüllen und es an uns zurücksenden (z.B. per E-Mail oder auf dem Postweg an die untenstehenden Adressen):'),
          {
            kind: 'form',
            lines: [
              '(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)',
              '',
              'An',
              '',
              'AYM VISION GmbH',
              'Schmiedeberg 15',
              '38551 Ribbesbüttel',
              'hello@amysurfwing.de',
              '',
              'Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf',
              'der folgenden Waren (*)/die Erbringung der folgenden Dienstleistung (*).',
              '',
              'Bestellt am (*)/ erhalten am (*)',
              '',
              'Name des/der Verbraucher(s)',
              'Anschrift des/der Verbraucher(s)',
              'Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)',
              'Datum',
              '',
              '______________________________',
              '(*) Unzutreffendes streichen.',
            ],
          },
        ],
      },
    ],
  },
  {
    num: '12',
    title: 'Schlussbestimmungen',
    clauses: [
      { num: '12.1', blocks: [p('Es findet das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts Anwendung. Ist der Kunde Kaufmann, eine juristische Person des öffentlichen Rechts oder ein öffentlich-rechtliches Sondervermögen, ist ausschließlicher Gerichtsstand für alle Streitigkeiten aus diesem Vertragsverhältnis der Sitz von AYM. Die gesetzlichen Vorschriften zur Beschränkung der Rechtswahl und zur Anwendbarkeit zwingender Vorschriften insbesondere des Staates, in dem der Kunde als Verbraucher seinen gewöhnlichen Aufenthalt hat, bleiben unberührt.')] },
      { num: '12.2', blocks: [p('Für jeden Vertrag gilt die bei Vertragsschluss einbezogene Fassung dieser AGB. Spätere Fassungen ändern bestehende Verträge nicht. Änderungen der Anwendung oder einer Staffel nach Ziffer 8 bleiben hiervon unberührt.')] },
      { num: '12.3', blocks: [p('Sollte eine Bestimmung dieser AGB unwirksam sein, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt. An die Stelle der unwirksamen Bestimmung treten die gesetzlichen Vorschriften.')] },
      { num: '12.4', blocks: [p('Es besteht für Verträge zwischen uns und Verbrauchern nach dem Verbraucherstreitbeilegungsgesetz („VSBG“) die Möglichkeit der alternativen Streitbeilegung vor einer Verbraucherschlichtungsstelle. Wir sind weder verpflichtet noch bereit, an einem solchen Streitbeilegungsverfahren nach dem VSBG teilzunehmen.')] },
    ],
  },
];
