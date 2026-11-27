// src/shop/PurchaseOnboarding.tsx
// Einmaliges Onboarding nach Kauf oder Einlösung:
// 1. Wer nutzt die App? (Sorgeberechtigt / 18+ selbst) — nur im Kauffluss
// 2. Zusatzfunktionen: Belastungsschutz + Lernfortschritt (beide default OFF)
// 3. Passcode einrichten (nicht überspringbar, nur wenn noch keiner gesetzt)

import { useState } from 'react';
import { hasParentPasscode, setParentPasscode, setParentUnlockedForMinutes } from '../settings/parentLock';
import {
  setGuardianConfirmed,
  setSafetyConsent,
  isSafetyConsentGiven,
  setLearningTraceVisible,
  isLearningTraceVisible,
} from '../settings/safetyConsent';

type GuardianType = 'guardian' | 'self';

type Screen =
  | { kind: 'guardian-select' }
  | { kind: 'bonus-options'; guardianType: GuardianType }
  | { kind: 'passcode-setup' };

interface Props {
  includeGuardianSelect: boolean;
  initialGuardianType?: GuardianType;
  onComplete: () => void;
}

export function PurchaseOnboarding({ includeGuardianSelect, initialGuardianType, onComplete }: Props) {
  const needsPasscode = !hasParentPasscode();

  const [screen, setScreen] = useState<Screen>(() => {
    if (includeGuardianSelect) return { kind: 'guardian-select' };
    return { kind: 'bonus-options', guardianType: initialGuardianType ?? 'guardian' };
  });

  const [belastungsschutzOn, setBelastungsschutzOn] = useState(() => isSafetyConsentGiven());
  const [lernfortschrittOn, setLernfortschrittOn] = useState(() => isLearningTraceVisible());

  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [passErr, setPassErr] = useState('');
  const [busy, setBusy] = useState(false);

  function advanceFromBonus() {
    setSafetyConsent(belastungsschutzOn);
    setLearningTraceVisible(lernfortschrittOn);
    if (needsPasscode) {
      setScreen({ kind: 'passcode-setup' });
    } else {
      onComplete();
    }
  }

  async function handlePasscodeSubmit() {
    if (pass.trim().length < 6) {
      setPassErr('Mindestens 6 Zeichen.');
      return;
    }
    if (pass.trim() !== pass2.trim()) {
      setPassErr('Die Passcodes stimmen nicht überein.');
      return;
    }
    setBusy(true);
    try {
      const ok = await setParentPasscode(pass.trim());
      if (!ok) {
        setPassErr('Mindestens 6 Zeichen.');
        return;
      }
      setParentUnlockedForMinutes(10);
      onComplete();
    } finally {
      setBusy(false);
    }
  }

  if (screen.kind === 'guardian-select') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-4">👤</div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Für wen richtest du die App ein?
            </h1>
          </div>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setGuardianConfirmed(true);
                setScreen({ kind: 'bonus-options', guardianType: 'guardian' });
              }}
              className="w-full text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-teal-400 hover:bg-teal-50 active:scale-[0.98] transition-all"
            >
              <p className="font-bold text-slate-900">Ich bin sorgeberechtigt</p>
              <p className="text-sm text-slate-500 mt-1">
                Ich richte Amy Surfwing für ein Kind ein.
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setGuardianConfirmed(false);
                setScreen({ kind: 'bonus-options', guardianType: 'self' });
              }}
              className="w-full text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-teal-400 hover:bg-teal-50 active:scale-[0.98] transition-all"
            >
              <p className="font-bold text-slate-900">
                Ich bin 18 Jahre oder älter und nutze die App selbst
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Kein Kind ist beteiligt — ich spiele selbst.
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen.kind === 'bonus-options') {
    const isGuardian = screen.guardianType === 'guardian';
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-start px-4 py-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-4">⚙️</div>
            <h1 className="text-2xl font-extrabold text-slate-900">Zusatzfunktionen</h1>
            <p className="mt-2 text-sm text-slate-500">
              Beide Optionen sind standardmäßig deaktiviert.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900">Belastungsschutz</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isGuardian
                    ? 'Bei belastenden Themen wird dein Kind sanft weitergeleitet.'
                    : 'Bei belastenden Themen wirst du sanft weitergeleitet.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={belastungsschutzOn}
                onClick={() => setBelastungsschutzOn(v => !v)}
                className={[
                  'relative shrink-0 mt-0.5 h-7 w-12 rounded-full border-2 transition-colors focus:outline-none',
                  belastungsschutzOn
                    ? 'bg-teal-500 border-teal-500'
                    : 'bg-slate-200 border-slate-300',
                ].join(' ')}
              >
                <span
                  className={[
                    'block h-4 w-4 rounded-full bg-white shadow transition-transform',
                    belastungsschutzOn ? 'translate-x-6 translate-y-0.5' : 'translate-x-1 translate-y-0.5',
                  ].join(' ')}
                />
              </button>
            </div>
            <details className="text-xs">
              <summary className="cursor-pointer text-teal-700 font-semibold hover:underline">
                Was bedeutet das?
              </summary>
              <p className="mt-2 text-slate-500 leading-relaxed">
                Wenn Amy Surfwing in der Story sensible Themen erkennt, wird die App sanft reagieren und
                {isGuardian ? ' dich als Sorgeberechtigte:n informieren' : ' dich informieren'}.
                Diese Einwilligung kann jederzeit im Verwaltungsbereich widerrufen werden.
              </p>
            </details>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900">Lernfortschritt</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Zeigt Entwicklungsbereiche im Verwaltungsbereich.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={lernfortschrittOn}
                onClick={() => setLernfortschrittOn(v => !v)}
                className={[
                  'relative shrink-0 mt-0.5 h-7 w-12 rounded-full border-2 transition-colors focus:outline-none',
                  lernfortschrittOn
                    ? 'bg-teal-500 border-teal-500'
                    : 'bg-slate-200 border-slate-300',
                ].join(' ')}
              >
                <span
                  className={[
                    'block h-4 w-4 rounded-full bg-white shadow transition-transform',
                    lernfortschrittOn ? 'translate-x-6 translate-y-0.5' : 'translate-x-1 translate-y-0.5',
                  ].join(' ')}
                />
              </button>
            </div>
            <details className="text-xs">
              <summary className="cursor-pointer text-teal-700 font-semibold hover:underline">
                Was bedeutet das?
              </summary>
              <p className="mt-2 text-slate-500 leading-relaxed">
                Amy Surfwing erkennt Muster in den Antworten und macht Entwicklungsbereiche sichtbar.
                Wenn diese Option aktiv ist, siehst du die Auswertung im Verwaltungsbereich.
                Die Daten bleiben ausschließlich lokal auf diesem Gerät — unabhängig von dieser Einstellung.
              </p>
            </details>
          </div>

          <p className="text-xs text-slate-400 text-center px-2">
            Diese Einstellungen können jederzeit im Verwaltungsbereich geändert werden.
          </p>

          <button
            type="button"
            onClick={advanceFromBonus}
            className="w-full py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 active:scale-[0.97] transition-all"
          >
            Weiter →
          </button>
        </div>
      </div>
    );
  }

  if (screen.kind === 'passcode-setup') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h1 className="text-2xl font-extrabold text-slate-900">Passcode einrichten</h1>
            <p className="mt-2 text-sm text-slate-600">
              Der Passcode schützt den Verwaltungsbereich. Falls du ihn vergisst, kannst du ihn
              mit deinen 24 Wörtern zurücksetzen.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Passcode (mind. 6 Zeichen)
              </label>
              <input
                type="password"
                value={pass}
                onChange={e => { setPass(e.target.value); setPassErr(''); }}
                placeholder="mind. 6 Zeichen"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-300"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Passcode wiederholen</label>
              <input
                type="password"
                value={pass2}
                onChange={e => { setPass2(e.target.value); setPassErr(''); }}
                placeholder="nochmal eingeben"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-300"
              />
            </div>
            {passErr && <p className="text-sm text-red-600">{passErr}</p>}
          </div>

          <button
            type="button"
            onClick={handlePasscodeSubmit}
            disabled={busy}
            className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-60 active:scale-[0.97] transition-all"
          >
            {busy ? 'Bitte warten …' : 'Passcode setzen & loslegen →'}
          </button>
        </div>
      </div>
    );
  }

  return null;
}
