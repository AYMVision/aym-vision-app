// src/analytics/StatsConsentBanner.tsx
// Schmaler Hinweis beim ersten Besuch eines Geräts: Einwilligung zur Nutzungsstatistik.
// Richtet sich an Erwachsene. Blockiert nichts. Nicht im Schulmodus.

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { setStatsConsent, shouldAskForStats } from './statsConsent';
import { loadMatomoIfAllowed, trackConsentGranted, trackPage } from './matomo';

export default function StatsConsentBanner() {
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(false);

  // Bei jedem Seitenwechsel neu prüfen (z. B. nach Aktivierung des Jury-Zugangs).
  // Auf der Jury-Seite nie zeigen.
  if (dismissed || pathname.startsWith('/spatz') || pathname.startsWith('/lehrkraft-einrichten') || !shouldAskForStats()) return null;

  function decide(granted: boolean) {
    setStatsConsent(granted);
    setDismissed(true);
    if (granted && loadMatomoIfAllowed()) {
      trackConsentGranted('Hinweis');
      // aktuelle Seite einmal zählen (bereinigt: nur Bereich, keine Daten)
      trackPage(window.location.origin + '/', document.title);
    }
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Nutzungsstatistik"
      className="fixed inset-x-0 z-[900] px-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-4"
    >
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white/95 backdrop-blur px-4 py-3 shadow-lg">
        <p className="text-sm text-slate-800 leading-snug">
          <strong>Hilf uns, Amy Surfwing besser zu machen:</strong> Dürfen wir zählen, welche Seiten genutzt
          werden? Ohne Cookies, ohne Namen, gekürzte IP-Adresse, eigener Server in Deutschland.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Für Erwachsene – Kinder bitte Eltern fragen.{' '}
          <Link to="/datenschutzhinweise" className="underline underline-offset-2 hover:text-slate-700">
            Mehr erfahren
          </Link>
        </p>
        <div className="mt-2.5 flex gap-2">
          <button
            type="button"
            onClick={() => decide(true)}
            className="flex-1 rounded-xl bg-[var(--color-teal-700)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-teal-800)]"
          >
            Ja, gern
          </button>
          <button
            type="button"
            onClick={() => decide(false)}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Nein
          </button>
        </div>
      </div>
    </div>
  );
}
