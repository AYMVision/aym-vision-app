// src/settings/consentRecords.ts
// Nachweis der Einwilligungen (Art. 7 Abs. 1 DSGVO): Zu jeder Einwilligung wird auf dem
// Gerät festgehalten, ob sie erteilt ist, WANN und in WELCHER FASSUNG des Texts – und
// bei einem Widerruf, wann widerrufen wurde. Angezeigt im Verwaltungsbereich und Teil
// der Datei mit den Nutzungsdaten.
//
// Die eigentlichen Schalter (safetyConsent.ts, analytics/consent.ts, statsConsent.ts)
// rufen recordConsent() auf. Diese Datei importiert sie bewusst NICHT (keine Zyklen).
//
// WICHTIG: Wird ein Einwilligungstext geändert, eine NEUE Fassung in CONSENT_TEXTS
// anlegen und CURRENT_CONSENT_VERSION umstellen. Alte Fassungen nie löschen.

export type ConsentId = 'belastungsschutz' | 'entwicklungsbereiche' | 'qualitaetssicherung' | 'nutzungsstatistik';

export const CONSENT_IDS: ConsentId[] = [
  'belastungsschutz',
  'entwicklungsbereiche',
  'qualitaetssicherung',
  'nutzungsstatistik',
];

export const CURRENT_CONSENT_VERSION = '2026-12';
/** Für Einwilligungen, die vor Einführung des Nachweises erteilt wurden */
export const LEGACY_CONSENT_VERSION = 'vor-2026-12';

export const CONSENT_TITLES: Record<ConsentId, string> = {
  belastungsschutz: 'Belastungsschutz',
  entwicklungsbereiche: 'Entwicklungsbereiche',
  qualitaetssicherung: 'Qualitätssicherung',
  nutzungsstatistik: 'Nutzungsstatistik',
};

/** Wortlaut je Fassung – genau so, wie er beim Zustimmen angezeigt wird. */
export const CONSENT_TEXTS: Record<ConsentId, Record<string, string>> = {
  belastungsschutz: {
    '2026-12':
      'Ich willige ein, dass die Anwendung die Antworten meines Kindes auf Amys Fragen auf dem Gerät auf Hinweise auf Selbstverletzung, Suizidgedanken, Essstörungen, Gewalt gegen mein Kind durch Erwachsene aus seinem Umfeld, Gewaltdrohungen oder sexuelle Inhalte prüft, um ihm Hilfsangebote zu zeigen. Dabei kann die Geschichte kurz anhalten oder eine Eingabe nicht übernommen werden. Die Prüfung findet nur auf dem Gerät statt. Ohne Einwilligung lässt sich die Geschichte weiterspielen. Ich kann die Einwilligung im Verwaltungsbereich jederzeit widerrufen.',
  },
  entwicklungsbereiche: {
    '2026-12':
      'Amy Surfwing erkennt Muster in den Story-Antworten und macht Entwicklungsbereiche sichtbar — zum Beispiel Medienkompetenz, Kritisches Denken oder Empathie. Die Auswertung erscheint im Verwaltungsbereich und hilft, den Lernstand einzuschätzen. Diese Daten bleiben ausschließlich lokal auf diesem Gerät. Diese Funktion kann jederzeit im Verwaltungsbereich deaktiviert werden.',
  },
  qualitaetssicherung: {
    '2026-12':
      'Ich willige ein, dass die Anwendung auf dem Gerät aufschreibt, welche Kapitel und Episoden mein Kind gespielt hat, wie viele Punkte seine Antworten auf Auswahlfragen je Lernbereich und Indikator gebracht haben, bei einem Teil der Schritte auch welche Stufe seine freien Antworten auf die Reflexionsfragen erreicht haben, wie oft es eine Antwort versucht hat, welche Themen vorkamen und ob eine Antwort nicht übernommen wurde und warum (etwa wegen einer Beleidigung, eines Schimpfworts, von Herabwürdigung oder Hass, der Billigung von Mobbing, der Absicht zu Falschmeldungen, einer persönlichen Angabe oder weil sie zu kurz war), jeweils mit Datum, der Kennung des Schritts, der Art der Eingabe und einer zufälligen Kennung. Den Text der Antworten enthält die Aufzeichnung nicht. Ich kann sie ansehen und löschen. Ich kann die Einwilligung jederzeit widerrufen.',
  },
  nutzungsstatistik: {
    '2026-12':
      'Hilf uns, Amy Surfwing besser zu machen: Dürfen wir zählen, welche Seiten genutzt werden? Ohne Cookies, ohne Namen, gekürzte IP-Adresse, eigener Server in Deutschland. Für Erwachsene – Kinder bitte Eltern fragen.',
  },
};

export type ConsentRecord = {
  status: 'granted' | 'denied';
  /** Zeitpunkt der Erteilung bzw. Ablehnung (ISO). null = vor Einführung des Nachweises, genaues Datum unbekannt */
  at: string | null;
  /** Fassung des Texts, dem zugestimmt bzw. der abgelehnt wurde */
  version: string;
  /** Zeitpunkt des Widerrufs (ISO), falls eine erteilte Einwilligung widerrufen wurde */
  revokedAt?: string;
};

const KEY = 'aym_consent_records_v1';

type Store = Partial<Record<ConsentId, ConsentRecord>>;

function readStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const v = JSON.parse(raw) as Store;
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

function writeStore(s: Store): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch { /* ignore */ }
}

export function getConsentRecord(id: ConsentId): ConsentRecord | null {
  return readStore()[id] ?? null;
}

export function getAllConsentRecords(): Store {
  return readStore();
}

/**
 * Hält eine Entscheidung fest. Nur echte Änderungen werden gespeichert:
 * – erneutes „Ja“ bei bestehendem „Ja“ ändert Datum/Fassung nicht,
 * – „Nein“ nach „Ja“ = Widerruf (Datum der Erteilung bleibt sichtbar).
 */
export function recordConsent(
  id: ConsentId,
  granted: boolean,
  now = new Date(),
  opts: { renew?: boolean } = {},
): void {
  const store = readStore();
  const prev = store[id];
  const iso = now.toISOString();

  if (granted) {
    // renew: erneute ausdrückliche Zustimmung (z. B. Statistik nach 12 Monaten) → neues Datum
    if (prev?.status === 'granted' && !opts.renew) return;
    store[id] = { status: 'granted', at: iso, version: CURRENT_CONSENT_VERSION };
  } else {
    if (prev?.status === 'denied') return;
    store[id] = prev?.status === 'granted'
      ? { ...prev, status: 'denied', revokedAt: iso }
      : { status: 'denied', at: iso, version: CURRENT_CONSENT_VERSION };
  }
  writeStore(store);
}

/** Löscht den Nachweis einer Einwilligung (z. B. beim Zurücksetzen des Geräts). */
export function clearConsentRecords(): void {
  try {
    localStorage.removeItem(KEY);
  } catch { /* ignore */ }
}

// ---------------------------------------------------------------------------
// Übernahme bestehender Einwilligungen (vor Einführung des Nachweises)
// Liest die bisherigen Speicherstellen direkt, ohne die Module zu importieren.
// ---------------------------------------------------------------------------

function legacyState(id: ConsentId): { granted: boolean; at: string | null } | null {
  try {
    switch (id) {
      case 'belastungsschutz': {
        if (localStorage.getItem('aym_safety_consent_v1') !== 'true') return null;
        return { granted: true, at: localStorage.getItem('aym_safety_consent_date_v1') };
      }
      case 'entwicklungsbereiche':
        return localStorage.getItem('aym_learning_trace_visible_v1') === 'true'
          ? { granted: true, at: null }
          : null;
      case 'qualitaetssicherung': {
        const v = localStorage.getItem('aym_analytics_consent_v1');
        if (v === 'granted') return { granted: true, at: null };
        return null;
      }
      case 'nutzungsstatistik': {
        const raw = localStorage.getItem('aym_stats_consent_v1');
        if (!raw) return null;
        const v = JSON.parse(raw) as { status?: string; at?: number };
        if (v?.status !== 'granted') return null;
        return { granted: true, at: typeof v.at === 'number' ? new Date(v.at).toISOString() : null };
      }
    }
  } catch {
    return null;
  }
}

/**
 * Beim App-Start: Einwilligungen, die schon vor dem Nachweis erteilt waren, übernehmen –
 * mit vorhandenem Datum (falls gespeichert) und der Fassung „vor Dezember 2026“.
 * Ein Datum wird nie erfunden.
 */
export function migrateLegacyConsents(): void {
  const store = readStore();
  let changed = false;
  for (const id of CONSENT_IDS) {
    if (store[id]) continue;
    const legacy = legacyState(id);
    if (!legacy?.granted) continue;
    store[id] = { status: 'granted', at: legacy.at, version: LEGACY_CONSENT_VERSION };
    changed = true;
  }
  if (changed) writeStore(store);
}

// ---------------------------------------------------------------------------
// Anzeige
// ---------------------------------------------------------------------------

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export function versionLabel(version: string): string {
  if (version === LEGACY_CONSENT_VERSION) return 'ältere Fassung (vor Dezember 2026)';
  const m = version.match(/^(\d{4})-(\d{2})$/);
  if (!m) return `Fassung ${version}`;
  return `Fassung ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatConsentDate(iso: string | null): string {
  if (!iso) return 'vor Einführung des Nachweises im Dezember 2026 (genaues Datum nicht festgehalten)';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Wortlaut der Fassung (oder null, wenn für diese Fassung kein Text vorliegt) */
export function consentText(id: ConsentId, version: string): string | null {
  return CONSENT_TEXTS[id][version] ?? null;
}

/** Für die Datei mit den Nutzungsdaten: kompakte Übersicht ohne Namen */
export function consentsForExport(): Record<ConsentId, ConsentRecord | null> {
  const store = readStore();
  return {
    belastungsschutz: store.belastungsschutz ?? null,
    entwicklungsbereiche: store.entwicklungsbereiche ?? null,
    qualitaetssicherung: store.qualitaetssicherung ?? null,
    nutzungsstatistik: store.nutzungsstatistik ?? null,
  };
}
