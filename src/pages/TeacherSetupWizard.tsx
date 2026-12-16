// src/pages/TeacherSetupWizard.tsx
// Lehrkraft-Zugang einrichten (Pädagogen- und Unterrichtslizenz, Code-Typ „s1-teacher“)
//
// Eigenes Gerät:  AGB → Code → Verwaltungspasswort → Profil (Name, PIN empfohlen) → 24 Wörter → Fertig
// Schulgerät:     kein eigener Assistent – Hinweis: im Verwaltungsbereich „+ Neues Profil“ anlegen
//                 und dort den Lehrkraft-Code eingeben (PIN ist dort Pflicht).
//
// Einwilligungen (Belastungsschutz, Entwicklungsbereiche, Qualitätssicherung, Statistik)
// werden nicht abgefragt – im Lehrkraft-Profil bleiben alle aus.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { hasParentPasscode, setParentPasscode, setParentUnlockedForMinutes } from '../settings/parentLock';
import { markParentSetupDone } from '../common/firstRun';
import { isEducationMode } from '../settings/appSettings';
import { redeemForActiveProfile, redeemOutcomeMessage } from '../shop/redeemForActiveProfile';
import VoucherCodeEntry from '../shop/VoucherCodeEntry';
import { BackupPrompt } from '../identity/BackupPrompt';
import { setProfilePin } from '../profile/profileIndex';
import { getActiveProfileId } from '../profile/profileStorage';
import { useProfile } from '../profile/useProfile';
import {
  formatTeacherUntil,
  isTeacherProfile,
  storeTeacherGrant,
  TEACHER_CONTENT_ID,
  TEACHER_LICENSE_MONTHS,
} from '../gating/teacherLicense';
import { ensureIdentity } from '../identity/storage';
import { initIdentity } from '../identity/useIdentity';
import { finishTeacherProfile, prepareTeacherTargetProfile } from '../teacher/teacherSetup';

type Step = 'legal' | 'code' | 'password' | 'profile' | 'words' | 'done';

const CONTACT = 'hello@amysurfwing.de';

/**
 * Nur im lokalen Testmodus (npm run dev): Dieser Code richtet ein Lehrkraft-Profil ein,
 * ohne den Server zu fragen. Auf amysurfwing.de (Produktion) ist er wirkungslos.
 */
const DEV_TEACHER_TEST_CODE = '11111111-1111-1111-1111-111111111111';

async function simulateTeacherRedeem(profileId: string): Promise<{ kind: 'ok' }> {
  await ensureIdentity(); // 24 Wörter für den Sicherungs-Schritt
  await initIdentity();
  localStorage.setItem(`aym_p_${profileId}__aym_owned_content`, JSON.stringify([TEACHER_CONTENT_ID]));
  storeTeacherGrant(profileId, new Date().toISOString());
  return { kind: 'ok' };
}

function Shell({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        {onClose && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label="Schließen"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors text-lg"
            >
              ✕
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

function Header({ icon, title, text }: { icon: string; title: string; text?: React.ReactNode }) {
  return (
    <div className="text-center">
      <div className="text-5xl mb-3">{icon}</div>
      <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
      {text && <p className="mt-2 text-sm text-slate-500 leading-relaxed">{text}</p>}
    </div>
  );
}

const primaryBtn =
  'w-full py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm hover:bg-teal-700 disabled:opacity-40 transition-colors';

export default function TeacherSetupWizard() {
  const navigate = useNavigate();
  const { reloadProfile } = useProfile();
  const close = () => navigate(-1);

  const [step, setStep] = useState<Step>('legal');
  const [agbChecked, setAgbChecked] = useState(false);
  const [personalChecked, setPersonalChecked] = useState(false);

  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string | null>(null);

  const [pass, setPass] = useState('');
  const [passRepeat, setPassRepeat] = useState('');
  const [passError, setPassError] = useState('');
  const [passBusy, setPassBusy] = useState(false);

  const [name, setName] = useState('Lehrkraft');
  const [pin, setPin] = useState('');
  const [pinRepeat, setPinRepeat] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);

  // ── Schulgerät: Lehrkraft-Profil wird im Verwaltungsbereich angelegt ─────────
  if (isEducationMode()) {
    return (
      <Shell onClose={close}>
        <Header
          icon="🧑‍🏫"
          title="Lehrkraft-Zugang auf einem Schulgerät"
          text="Dieses Gerät ist schon für Schülerinnen und Schüler eingerichtet. Ihr Lehrkraft-Zugang bekommt hier ein eigenes Profil – die Profile der Kinder bleiben unverändert."
        />
        <ol className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4 space-y-3 text-sm text-slate-700">
          <li className="flex gap-3"><span className="font-extrabold text-teal-700">1</span><span>Auf „Profil wechseln“ → <strong>„+ Neues Profil“</strong> tippen und das Verwaltungspasswort eingeben.</span></li>
          <li className="flex gap-3"><span className="font-extrabold text-teal-700">2</span><span>Name eingeben (z. B. „Frau Müller“) und dann <strong>Ihren Lehrkraft-Code</strong> scannen oder abtippen.</span></li>
          <li className="flex gap-3"><span className="font-extrabold text-teal-700">3</span><span>Eine <strong>PIN festlegen</strong> – auf Schulgeräten Pflicht, damit kein Kind in Ihr Profil kommt.</span></li>
        </ol>
        <button
          type="button"
          onClick={() => navigate('/stories', { state: { showProfileSwitcher: true } })}
          className={primaryBtn}
        >
          Neues Profil anlegen →
        </button>
      </Shell>
    );
  }

  // ── 1. AGB ─────────────────────────────────────────────────────────────────
  if (step === 'legal') {
    return (
      <Shell onClose={close}>
        <Header
          icon="🧑‍🏫"
          title="Lehrkraft-Zugang einrichten"
          text="Mit Ihrem persönlichen Lehrkraft-Code ist die ganze Staffel 1 sofort frei – Sie können jederzeit zu jeder Episode und jedem Kapitel springen."
        />

        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4 space-y-3 text-sm">
          {[
            ['🎟️', 'Code eingeben', 'Den Lehrkraft-Code scannen oder abtippen.'],
            ['🔑', 'Verwaltungspasswort festlegen', 'Schützt die Einstellungen auf diesem Gerät.'],
            ['🙂', 'Ihr Profil', 'Name und – empfohlen – eine PIN, falls ein Kind das Gerät benutzt.'],
            ['📝', '24 Sicherungswörter', 'Damit nehmen Sie Ihren Zugang auf ein anderes Gerät mit.'],
          ].map(([icon, title, text]) => (
            <div key={title} className="flex items-start gap-3">
              <span className="text-lg shrink-0">{icon}</span>
              <div>
                <div className="font-semibold text-slate-900">{title}</div>
                <div className="text-xs text-slate-500">{text}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-xs text-sky-900 leading-relaxed space-y-1.5">
          <p>
            Die Lizenz gilt {TEACHER_LICENSE_MONTHS} Monate ab dem Einlösen. Es werden keine Lernstände von
            Schülerinnen und Schülern erfasst.
          </p>
          <p>
            Mit der Einrichtung nehmen Sie unsere{' '}
            <a href="#/datenschutzhinweise" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              Datenschutzhinweise
            </a>{' '}
            zur Kenntnis.
          </p>
        </div>

        <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={personalChecked}
            onChange={(e) => setPersonalChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
          />
          <span className="text-sm text-slate-700 leading-snug">
            Ich bin pädagogische Fachkraft und nutze den Zugang persönlich für meinen Unterricht.
          </span>
        </label>

        <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={agbChecked}
            onChange={(e) => setAgbChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
          />
          <span className="text-sm text-slate-700 leading-snug">
            Ich habe die{' '}
            <a
              href="#/agb"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-teal-700 underline"
            >
              Allgemeinen Geschäftsbedingungen
            </a>{' '}
            gelesen und akzeptiere sie.
          </span>
        </label>

        <button
          type="button"
          disabled={!agbChecked || !personalChecked}
          onClick={() => setStep('code')}
          className={primaryBtn}
        >
          Weiter →
        </button>
      </Shell>
    );
  }

  // ── 2. Code ────────────────────────────────────────────────────────────────
  async function handleCode(voucherId: string) {
    setCodeBusy(true);
    setCodeError(null);
    try {
      const pid = profileId ?? prepareTeacherTargetProfile();
      setProfileId(pid);
      // Nur lokal (npm run dev): Test-Lehrkraft-Code ohne Server
      const outcome = import.meta.env.DEV && voucherId === DEV_TEACHER_TEST_CODE
        ? await simulateTeacherRedeem(pid)
        : await redeemForActiveProfile(voucherId);
      if (outcome.kind !== 'ok') {
        setCodeError(redeemOutcomeMessage(outcome));
        return;
      }
      if (!isTeacherProfile(pid)) {
        setCodeError(
          `Das war kein Lehrkraft-Code, sondern ein Code für ein Kinderprofil. Er wurde diesem Profil ` +
          `zugeordnet. Für den Lehrkraft-Zugang brauchen Sie einen eigenen Lehrkraft-Code – bei Fragen: ${CONTACT}`,
        );
        return;
      }
      markParentSetupDone();
      finishTeacherProfile(pid, name);
      reloadProfile();
      setStep(hasParentPasscode() ? 'profile' : 'password');
    } finally {
      setCodeBusy(false);
    }
  }

  if (step === 'code') {
    return (
      <Shell onClose={close}>
        <Header icon="🎟️" title="Lehrkraft-Code eingeben" text="Bitte Ihren persönlichen Lehrkraft-Code scannen oder abtippen." />
        <VoucherCodeEntry
          onCode={(id) => void handleCode(id)}
          busy={codeBusy}
          error={codeError}
          onInputChange={() => setCodeError(null)}
        />
        <p className="text-xs text-slate-400 text-center leading-relaxed">
          Codes für Schülerinnen und Schüler bitte unter „Schülergeräte einrichten“ verwenden.
        </p>
      </Shell>
    );
  }

  // ── 3. Verwaltungspasswort ─────────────────────────────────────────────────
  async function handlePassword() {
    setPassError('');
    if (pass.length < 6) { setPassError('Das Passwort muss mindestens 6 Zeichen haben.'); return; }
    if (pass !== passRepeat) { setPassError('Die Passwörter stimmen nicht überein.'); return; }
    setPassBusy(true);
    try {
      const ok = await setParentPasscode(pass);
      if (!ok) { setPassError('Das Passwort muss mindestens 6 Zeichen haben.'); return; }
      setParentUnlockedForMinutes(10);
      setStep('profile');
    } finally {
      setPassBusy(false);
    }
  }

  if (step === 'password') {
    return (
      <Shell>
        <Header icon="🔑" title="Verwaltungspasswort festlegen" text="Damit kommen nur Sie in den Verwaltungsbereich – mit Lizenz, 24 Wörtern und Einstellungen." />
        <div className="space-y-3">
          <input
            type="password"
            value={pass}
            onChange={(e) => { setPass(e.target.value); setPassError(''); }}
            placeholder="Passwort (mind. 6 Zeichen)"
            className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-teal-300"
            autoComplete="new-password"
          />
          <input
            type="password"
            value={passRepeat}
            onChange={(e) => { setPassRepeat(e.target.value); setPassError(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') void handlePassword(); }}
            placeholder="Passwort wiederholen"
            className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-teal-300"
            autoComplete="new-password"
          />
          {passError && <p className="text-sm text-red-600">{passError}</p>}
        </div>
        <button type="button" disabled={!pass || !passRepeat || passBusy} onClick={() => void handlePassword()} className={primaryBtn}>
          {passBusy ? '…' : 'Weiter →'}
        </button>
      </Shell>
    );
  }

  // ── 4. Profil ──────────────────────────────────────────────────────────────
  async function handleProfile(withPin: boolean) {
    setProfileError('');
    const pid = profileId ?? getActiveProfileId();
    if (!pid) { setProfileError('Kein Profil gefunden. Bitte die Seite neu laden.'); return; }
    if (!name.trim()) { setProfileError('Bitte einen Namen eingeben.'); return; }
    if (withPin) {
      if (!/^\d{4}$/.test(pin)) { setProfileError('Die PIN muss aus 4 Ziffern bestehen.'); return; }
      if (pin !== pinRepeat) { setProfileError('Die PINs stimmen nicht überein.'); return; }
    }
    setProfileBusy(true);
    try {
      finishTeacherProfile(pid, name);
      if (withPin) await setProfilePin(pid, pin);
      reloadProfile();
      setStep('words');
    } finally {
      setProfileBusy(false);
    }
  }

  if (step === 'profile') {
    return (
      <Shell>
        <Header icon="🙂" title="Ihr Profil" text="Unter diesem Namen erscheinen Sie in der Geschichte. Eine PIN empfehlen wir, falls auch Kinder das Gerät benutzen." />
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Name</label>
            <input
              type="text"
              value={name}
              maxLength={20}
              onChange={(e) => { setName(e.target.value); setProfileError(''); }}
              className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-teal-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-500 mb-1">PIN (4 Ziffern)</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setProfileError(''); }}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-300"
                autoComplete="off"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">PIN wiederholen</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinRepeat}
                onChange={(e) => { setPinRepeat(e.target.value.replace(/\D/g, '')); setProfileError(''); }}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-300"
                autoComplete="off"
              />
            </div>
          </div>
          {profileError && <p className="text-sm text-red-600">{profileError}</p>}
        </div>
        <button type="button" disabled={profileBusy} onClick={() => void handleProfile(true)} className={primaryBtn}>
          {profileBusy ? '…' : 'Mit PIN speichern →'}
        </button>
        <button
          type="button"
          disabled={profileBusy}
          onClick={() => void handleProfile(false)}
          className="w-full text-sm text-slate-400 hover:text-slate-600 text-center"
        >
          Ohne PIN weiter
        </button>
      </Shell>
    );
  }

  // ── 5. 24 Wörter ───────────────────────────────────────────────────────────
  if (step === 'words') {
    return (
      <Shell>
        <Header icon="📝" title="24 Sicherungswörter" text="Gleich sehen Sie Ihre 24 Wörter. Bitte aufschreiben – damit nehmen Sie Ihren Zugang auf ein anderes Gerät mit." />
        <BackupPrompt onDone={() => setStep('done')} onCancel={() => setStep('done')} />
      </Shell>
    );
  }

  // ── Fertig ─────────────────────────────────────────────────────────────────
  const until = formatTeacherUntil(profileId ?? getActiveProfileId());
  return (
    <Shell>
      <Header
        icon="✅"
        title="Lehrkraft-Zugang ist aktiv"
        text={
          <>
            Die ganze Staffel 1 ist frei{until ? <> – bis einschließlich <strong>{until}</strong></> : null}.
            Im Verwaltungsbereich sehen Sie jederzeit, wie lange Ihre Lizenz noch läuft.
          </>
        }
      />
      <div className="rounded-2xl border border-teal-100 bg-teal-50 p-4 text-xs text-teal-900 leading-relaxed space-y-1">
        <p>📺 In jeder Geschichte finden Sie unten rechts den Knopf <strong>„📺 Beamer“</strong> – groß und ohne Menüleisten.</p>
        <p>⏱️ Ihr Profil meldet sich erst nach 45 Minuten ohne Bedienung ab.</p>
      </div>
      <button type="button" onClick={() => navigate('/stories', { replace: true })} className={primaryBtn}>
        Zur Staffel 1 →
      </button>
      <button
        type="button"
        onClick={() => navigate('/adult-settings')}
        className="w-full py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 font-semibold text-sm hover:bg-slate-50 transition-colors"
      >
        Zum Verwaltungsbereich →
      </button>
    </Shell>
  );
}
