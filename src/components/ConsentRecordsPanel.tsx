// src/components/ConsentRecordsPanel.tsx
// Verwaltungsbereich → „Meine Einwilligungen“: alle Einwilligungen mit Stand, Datum und
// Fassung des Texts (Nachweis nach Art. 7 Abs. 1 DSGVO). Der Wortlaut ist aufrufbar.
// Entwicklungsbereiche lassen sich hier erteilen bzw. widerrufen (sonst nirgends im
// Verwaltungsbereich änderbar).

import { useState } from 'react';
import {
  CONSENT_IDS,
  CURRENT_CONSENT_VERSION,
  CONSENT_TITLES,
  consentText,
  formatConsentDate,
  getConsentRecord,
  versionLabel,
  type ConsentId,
} from '../settings/consentRecords';
import { isLearningTraceVisible, setLearningTraceVisible } from '../settings/safetyConsent';

const WHERE_TO_CHANGE: Partial<Record<ConsentId, string>> = {
  belastungsschutz: 'Ändern unter „Sicherheit & Einwilligungen“.',
  qualitaetssicherung: 'Ändern unter „Qualitätssicherung“.',
  nutzungsstatistik: 'Ändern unter „Qualitätssicherung“ → Nutzungsstatistik.',
};

function StatusLine({ id }: { id: ConsentId }) {
  const rec = getConsentRecord(id);
  if (!rec) return <p className="text-xs text-slate-500">Keine Einwilligung erteilt.</p>;

  if (rec.status === 'granted') {
    return (
      <p className="text-xs text-[var(--color-teal-800)]">
        ✓ Erteilt am {formatConsentDate(rec.at)} · {versionLabel(rec.version)}
      </p>
    );
  }
  if (rec.revokedAt) {
    return (
      <p className="text-xs text-slate-600">
        Widerrufen am {formatConsentDate(rec.revokedAt)} (erteilt am {formatConsentDate(rec.at)} · {versionLabel(rec.version)})
      </p>
    );
  }
  return (
    <p className="text-xs text-slate-600">
      Abgelehnt am {formatConsentDate(rec.at)} · {versionLabel(rec.version)}
    </p>
  );
}

export default function ConsentRecordsPanel() {
  const [openText, setOpenText] = useState<ConsentId | null>(null);
  const [, setTick] = useState(0);
  const [traceOn, setTraceOn] = useState(() => isLearningTraceVisible());

  function setTrace(on: boolean) {
    setLearningTraceVisible(on);
    setTraceOn(on);
    setTick((v) => v + 1);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <p className="text-sm text-slate-600 leading-relaxed">
        Hier sehen Sie, welchen Funktionen Sie zugestimmt haben – mit Datum und der Fassung des Texts.
        Die Angaben werden nur auf diesem Gerät gespeichert. Sie sind auch Teil der Datei mit den
        Nutzungsdaten, die Sie uns senden können.
      </p>

      <ul className="divide-y divide-slate-100">
        {CONSENT_IDS.map((id) => {
          const rec = getConsentRecord(id);
          const version = rec?.version;
          const text = version ? consentText(id, version) : null;
          return (
            <li key={id} className="py-3 first:pt-0 last:pb-0">
              <div className="text-sm font-semibold text-slate-900">{CONSENT_TITLES[id]}</div>
              <div className="mt-0.5"><StatusLine id={id} /></div>

              {id === 'entwicklungsbereiche' ? (
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTrace(true)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      traceOn
                        ? 'bg-[var(--color-teal-700)] border-[var(--color-teal-700)] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    ✓ Ja
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrace(false)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      !traceOn
                        ? 'bg-slate-800 border-slate-800 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Nein
                  </button>
                </div>
              ) : (
                WHERE_TO_CHANGE[id] && <p className="mt-1 text-xs text-slate-400">{WHERE_TO_CHANGE[id]}</p>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => setOpenText(openText === id ? null : id)}
                  className="mt-1.5 text-xs font-semibold text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
                >
                  {openText === id ? 'Text ausblenden' : 'Text ansehen'}
                </button>
              </div>
              {openText === id && (
                <p className="mt-2 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
                  {text
                    ?? (rec
                      ? 'Für diese ältere Fassung wurde der Wortlaut nicht festgehalten.'
                      : `Aktuelle Fassung: ${consentText(id, CURRENT_CONSENT_VERSION) ?? ''}`)}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
