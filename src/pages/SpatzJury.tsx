// src/pages/SpatzJury.tsx
// Jury-Seite GOLDENER SPATZ 2027 – amysurfwing.de/#/spatz
//
// Begrüßung + Code-Feld + „Jetzt starten“. Fester Jury-Code (siehe jury/spatzJury.ts),
// mehrfach nutzbar, ohne Server. Kein Eltern-Assistent, keine Bestätigungen, keine 24 Wörter.
// Danach: Kinder-Onboarding (Amy, Avatar, Ton) → Staffel 1.
// Der Code kann auch im Link stehen: #/spatz?code=…

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import SmartImage from '../components/SmartImage';
import { assetUrl } from '../common/assetUrl';
import { shouldSkipOnboarding } from '../common/firstRun';
import {
  activateSpatzJury,
  isSpatzJuryActive,
  isSpatzJuryPeriodOver,
  isValidSpatzJuryCode,
} from '../jury/spatzJury';

const CONTACT = 'hello@amysurfwing.de';

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full px-3 py-1 text-xs sm:text-sm font-semibold bg-white/80 border border-white/60 text-[var(--color-teal-900)] backdrop-blur">
      {children}
    </span>
  );
}

export default function SpatzJury() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') ?? '');
  const [error, setError] = useState('');
  const [active, setActive] = useState(() => isSpatzJuryActive());

  function goOn() {
    // Erstes Mal: Onboarding wie für Kinder. Mit Spielstand: direkt zu Staffel 1.
    navigate(shouldSkipOnboarding() ? '/stories' : '/start');
  }

  function start() {
    if (isSpatzJuryPeriodOver()) {
      setError(`Der Jury-Zugang war bis 30. Juni 2027 gültig. Bei Fragen: ${CONTACT}`);
      return;
    }
    if (!isValidSpatzJuryCode(code)) {
      setError(`Dieser Code stimmt leider nicht. Bitte prüfen oder an ${CONTACT} schreiben.`);
      return;
    }
    setError('');
    activateSpatzJury();
    setActive(true);
    goOn();
  }

  return (
    <Layout>
      <div className="w-full max-w-6xl px-4 sm:px-6 lg:px-3 py-6 sm:py-10 space-y-6">

        {/* HERO – kurz */}
        <section className="relative overflow-hidden rounded-3xl border border-white/50 shadow-lg bg-white">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-teal-50)] via-white to-white" />
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[var(--color-teal-200)]/30 blur-2xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 p-6 sm:p-10 lg:pr-6 flex flex-col justify-center">
              <div className="text-xs sm:text-sm font-semibold text-[var(--color-teal-700)]">
                🐦 GOLDENER SPATZ 2027 · Interaktives &amp; Digitales Storytelling
              </div>
              <h1 className="mt-2 text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[var(--color-teal-900)] leading-tight">
                Willkommen, liebe Jury des GOLDENEN SPATZ!
              </h1>
              <p className="mt-4 max-w-2xl text-sm sm:text-base text-slate-700 leading-relaxed">
                <strong>Amy Surfwing (Staffel 1)</strong> ist eine interaktive, illustrierte Chat-Serie für Kinder
                ab neun Jahren. Die User begleiten die Klasse 7b durch Freundschaften, Konflikte und Abenteuer
                in der digitalen Welt.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge>5 Episoden · 49 Abschnitte</Badge>
                <Badge>ab 9 Jahre</Badge>
                <Badge>ca. 5 Min. am Tag</Badge>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[220px] sm:min-h-[300px] lg:min-h-[360px]">
              <SmartImage
                alt="Story-Welt von Amy Surfwing"
                className="absolute inset-0 w-full h-full object-cover object-center"
                sizes="(min-width: 1024px) 50vw, 100vw"
                avif={[
                  { src: assetUrl('media/ui/stories/stories-hero-512.avif'), w: 512 },
                  { src: assetUrl('media/ui/stories/stories-hero-1024.avif'), w: 1024 },
                ]}
                webp={[
                  { src: assetUrl('media/ui/stories/stories-hero-512.webp'), w: 512 },
                  { src: assetUrl('media/ui/stories/stories-hero-1024.webp'), w: 1024 },
                ]}
                fallback={assetUrl('media/ui/stories/stories-hero-1024.webp')}
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </section>

        {/* JURY-ZUGANG – das Wichtigste */}
        <section className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <div className="text-xs sm:text-sm font-semibold text-[var(--color-teal-700)]">🎟️ Jury-Zugang</div>
              {active ? (
                <>
                  <h2 className="mt-1 text-base sm:text-lg font-semibold text-[var(--color-teal-900)]">
                    ✓ Der Jury-Zugang ist auf diesem Gerät aktiv.
                  </h2>
                  <button
                    type="button"
                    onClick={goOn}
                    className="mt-4 inline-flex items-center justify-center rounded-2xl px-5 py-3 font-semibold bg-[var(--color-teal-600)] text-white hover:bg-[var(--color-teal-700)] transition-colors"
                  >
                    Weiter zu Staffel 1 →
                  </button>
                </>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); start(); }}>
                  <label htmlFor="spatz-code" className="mt-1 block text-base sm:text-lg font-semibold text-[var(--color-teal-900)]">
                    Ihr Jury-Zugangscode
                  </label>
                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <input
                      id="spatz-code"
                      type="text"
                      value={code}
                      onChange={(e) => { setCode(e.target.value); setError(''); }}
                      placeholder="z. B. SPATZ-27-…"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className="flex-1 min-w-0 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--color-teal-300)]"
                    />
                    <button
                      type="submit"
                      disabled={!code.trim()}
                      className="inline-flex items-center justify-center rounded-2xl px-5 py-3 font-semibold bg-[var(--color-teal-600)] text-white hover:bg-[var(--color-teal-700)] disabled:opacity-40 transition-colors"
                    >
                      Jetzt starten →
                    </button>
                  </div>
                  {error && (
                    <p role="alert" className="mt-2 text-sm text-red-700 leading-snug">{error}</p>
                  )}
                </form>
              )}
              <p className="mt-3 text-sm text-slate-600">📖 Tipp: mit Episode 1 beginnen und der Story von Anfang an folgen.</p>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-[var(--color-teal-50)] border border-[var(--color-teal-200)] px-4 py-3">
              <div className="text-sm font-semibold text-[var(--color-teal-900)]">Das Besondere am Jury-Zugang</div>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 leading-snug">
                <li>⏩ <strong>Ganze Staffel 1 sofort</strong> – normalerweise öffnet sich täglich die nächste Einheit von ca. 5 Minuten.</li>
                <li>✅ Ohne Anmeldung, Kauf oder Einwilligungen.</li>
                <li>🔁 Ein Code für alle Jury-Mitglieder. Gültig bis 30.06.2027.</li>
              </ul>
            </div>
          </div>
        </section>

      </div>
    </Layout>
  );
}
