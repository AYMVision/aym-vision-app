// src/components/PwaTransferBanner.tsx
// Erster Start der App-Kachel ohne Spielstand: bietet den Umzugs-Ablauf an
// (24 Wörter bei gekaufter Staffel / eingelöstem Code, danach Spielstand-Link oder Sicherungsdatei).
// Im Schulmodus nicht – dort läuft alles über den Verwaltungsbereich.

import { useState } from 'react';
import { usePwaContext } from '../common/usePwaContext';
import { isEducationMode } from '../settings/appSettings';
import MoveWizard from '../move/MoveWizard';

export default function PwaTransferBanner() {
  const { showTransferHint, dismiss } = usePwaContext();
  const [open, setOpen] = useState(false);

  if (!showTransferHint || isEducationMode()) return null;

  return (
    <>
      <div className="mb-4 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="text-xl">📲</span>
          <div className="flex-1">
            <p className="text-sm font-bold text-sky-900">Schon im Browser oder auf einem anderen Gerät gespielt?</p>
            <p className="mt-1 text-xs text-sky-800 leading-relaxed">
              Die App auf dem Home-Bildschirm startet leer. Hol dir hier deine Staffel (mit den 24 Wörtern)
              und deinen Spielstand (mit dem Spielstand-Link) herüber.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
              >
                Spielstand übernehmen →
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-100"
              >
                Neu starten
              </button>
            </div>
          </div>
        </div>
      </div>
      {open && <MoveWizard variant="pwa" onClose={() => setOpen(false)} />}
    </>
  );
}
