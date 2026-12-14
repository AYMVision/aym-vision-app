// src/pages/SpatzJury.tsx
// Jury-Seite GOLDENER SPATZ 2027 – amysurfwing.de/#/spatz
//
// Begrüßung + Code-Feld + „Jetzt starten“. Der Code ist ein normaler Server-Code
// (Code-Verwaltung). Kein Eltern-Assistent, keine Bestätigungen, keine 24 Wörter.
// Danach: Kinder-Onboarding (Amy, Avatar, Ton) → Staffel 1.
// Der Code kann auch im Link stehen: #/spatz?code=…

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import SmartImage from '../components/SmartImage';
import { assetUrl } from '../common/assetUrl';
import { shouldSkipOnboarding } from '../common/firstRun';
import { parseVoucherInput } from '../shop/qrScanner';
import { redeemForActiveProfile } from '../shop/redeemForActiveProfile';
import { activateSpatzJury, isSpatzJuryActive } from '../jury/spatzJury';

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState(() => isSpatzJuryActive());

  function goOn() {
    // Erstes Mal: Onboarding wie für Kinder. Mit Spielstand: direkt zu Staffel 1.
    navigate(shouldSkipOnboarding() ? '/stories' : '/start');
  }

  async function start() {
    if (busy) return;
    const id = parseVoucherInput(code);
    if (!id) {
      setError('Dieser Code sieht nicht vollständig aus. Bitte den ganzen Code eingeben oder einfügen.');
      return;
    }
    setError('');
    setBusy(true);
    const outcome = await redeemForActiveProfile(id);
    setBusy(false);
    if (outcome.kind === 'ok') {
      activateSpatzJury();
      setActive(true);
      goOn();
      return;
    }
    if (outcome.kind === 'invalid') {
      setError(`Dieser Code ist ungültig oder wurde schon auf einem anderen Gerät benutzt. Bitte schreiben Sie uns kurz an ${CONTACT} – wir senden gern sofort einen neuen.`);
    } else if (outcome.kind === 'network') {
      setError('Keine Verbindung zum Server. Bitte Internet prüfen und noch einmal versuchen.');
    } else {
      setError(`Das hat nicht geklappt (Fehler ${outcome.status}). Bitte noch einmal versuchen oder an ${CONTACT} schreiben.`);
    }
  }

  return (
    <Layout>
      <div className="w-full max-w-6xl px-4 sm:px-6 lg:px-3 py-6 sm:py-10 space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-white/50 shadow-lg bg-white">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-teal-50)] via-white to-white" />
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[var(--color-teal-200)]/30 blur-2xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* TEXT */}
            <div className="lg:col-span-6 p-6 sm:p-10 lg:pr-6 flex flex-col justify-center">
              <div className="text-xs sm:text-sm font-semibold text-[var(--color-teal-700)]">
                🐦 GOLDENER SPATZ 2027 · Interaktives &amp; Digitales Storytelling
              </div>

              <h1 className="mt-2 text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[var(--color-teal-900)] leading-tight">
                Willkommen, liebe Jury des GOLDENEN SPATZ!
              </h1>

              <p className="mt-4 max-w-2xl text-sm sm:text-base text-slate-700 leading-relaxed">
                Amy Surfwing ist eine interaktive Chat-Story: Kinder lesen und hören mit, entscheiden mit und
                begleiten Yasmin, Carlos &amp; Co. durch Klassenchat, Fake News und KI.
              </p>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-700 leading-relaxed">
                Normalerweise öffnet sich jeden Tag eine kurze Einheit – bewusst, damit Kinder nicht lange am
                Bildschirm bleiben und Zeit zum Nachdenken haben. <strong>Für Sie ist die ganze Staffel 1 sofort
                und ohne Wartezeit spielbar.</strong>
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <Badge>Staffel 1 · 5 Episoden</Badge>
                <Badge>ab 9 Jahre</Badge>
                <Badge>🔊 am schönsten mit Ton</Badge>
              </div>

            </div>

            {/* BILD */}
            <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[340px] lg:min-h-[420px]">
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

        {/* ZUGANG */}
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
                <form onSubmit={(e) => { e.preventDefault(); void start(); }}>
                  <label htmlFor="spatz-code" className="mt-1 block text-base sm:text-lg font-semibold text-[var(--color-teal-900)]">
                    Ihr Jury-Zugangscode
                  </label>
                  <p className="mt-1 text-sm text-slate-600">Code aus unserer E-Mail eingeben oder einfügen.</p>
                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <input
                      id="spatz-code"
                      type="text"
                      value={code}
                      onChange={(e) => { setCode(e.target.value); setError(''); }}
                      placeholder="Code eingeben oder einfügen"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      className="flex-1 min-w-0 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--color-teal-300)]"
                    />
                    <button
                      type="submit"
                      disabled={!code.trim() || busy}
                      className="inline-flex items-center justify-center rounded-2xl px-5 py-3 font-semibold bg-[var(--color-teal-600)] text-white hover:bg-[var(--color-teal-700)] disabled:opacity-40 transition-colors"
                    >
                      {busy ? 'Einen Moment …' : 'Jetzt starten →'}
                    </button>
                  </div>
                  {error && (
                    <p role="alert" className="mt-2 text-sm text-red-700 leading-snug">{error}</p>
                  )}
                </form>
              )}
            </div>

            <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
              <div className="text-sm font-semibold text-slate-800">Gut zu wissen</div>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600 leading-snug">
                <li>📱 Am schönsten auf dem iPad oder Tablet – mit Ton.</li>
                <li>🏠 Safari löscht den Spielstand nach 7 Tagen ohne Nutzung. Über „Teilen → Zum Home-Bildschirm“ bleibt er erhalten.</li>
                <li>✉️ Fragen? <a href={`mailto:${CONTACT}`} className="underline underline-offset-2">{CONTACT}</a></li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
