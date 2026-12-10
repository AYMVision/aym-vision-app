// src/pages/StaffelFreischalten.tsx
// Auswahl-Screen: Staffel-Code einlösen ODER Staffel kaufen ODER Kauf wiederherstellen.
// Wird vom Paywall-Button in StoryV02 aufgerufen.

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { RestoreIdentityModal } from '../identity/RestoreIdentityModal';

const stripeEnabled = !!import.meta.env.VITE_ENABLE_STRIPE;

export default function StaffelFreischalten() {
  const navigate = useNavigate();
  const [showRestore, setShowRestore] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
      <div className="w-full max-w-md space-y-5">

        <div className="text-center">
          <div className="text-5xl mb-3">🔒</div>
          <h1 className="text-2xl font-extrabold text-slate-900">Staffel 1 freischalten</h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Frag deine/n Erwachsenen — nur Sorgeberechtigte oder Volljährige können freischalten.
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-800">Nur für Sorgeberechtigte oder Erwachsene ab 18 Jahren</p>
          <p className="text-xs text-amber-700 mt-1">
            Kauf und Einlösung sind ausschließlich Erziehungsberechtigten und volljährigen Personen vorbehalten.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            to="/redeem-voucher"
            className="flex items-center justify-between w-full rounded-2xl bg-teal-600 px-5 py-4 text-white font-semibold hover:bg-teal-700 transition-colors"
          >
            <span>🎟️ Staffel-Code einlösen</span>
            <span>→</span>
          </Link>

          {stripeEnabled ? (
            <button
              type="button"
              onClick={() => navigate('/checkout/staffel-1')}
              className="flex items-center justify-between w-full rounded-2xl border-2 border-teal-600 bg-white px-5 py-4 text-teal-700 font-semibold hover:bg-teal-50 transition-colors"
            >
              <span>Staffel 1 kaufen — einmalig 24 €</span>
              <span>→</span>
            </button>
          ) : (
            <a
              href="mailto:hello@amysurfwing.de?subject=Staffel%201%20kaufen"
              className="flex items-center justify-between w-full rounded-2xl border-2 border-teal-600 bg-white px-5 py-4 text-teal-700 font-semibold hover:bg-teal-50 transition-colors"
            >
              <span>Jetzt per E-Mail anfragen →</span>
              <span>→</span>
            </a>
          )}

          <p className="text-xs text-slate-400 text-center leading-relaxed">
            ✓ 5 Episoden · 49 Spieltage à ca. 5 Min. · Einmalkauf — kein Abo
          </p>

          <button
            type="button"
            onClick={() => setShowRestore(true)}
            className="flex items-center justify-between w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
          >
            <span>🔑 Bereits gekauft? Wiederherstellen</span>
            <span>→</span>
          </button>
          <p className="text-xs text-slate-400 text-center leading-relaxed">
            Gerät gewechselt oder App neu installiert? Mit den 24 Sicherheitswörtern Kauf wiederherstellen.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-full py-2 text-sm text-slate-400 hover:text-slate-600 text-center"
        >
          ← Zurück
        </button>

      </div>

      {showRestore && (
        <RestoreIdentityModal
          onDone={() => { setShowRestore(false); navigate(-1); }}
          onCancel={() => setShowRestore(false)}
        />
      )}
    </div>
  );
}
