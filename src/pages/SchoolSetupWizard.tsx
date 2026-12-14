// src/pages/SchoolSetupWizard.tsx
// Schul-Setup: Legal → Zugang (Schulcode) → Code (Verwaltungspasswort) → Fertig

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { hasParentPasscode, setParentPasscode, setParentUnlockedForMinutes } from '../settings/parentLock';
import { isParentSetupDone, markParentSetupDone } from '../common/firstRun';
import { saveSettings, loadSettings } from '../settings/appSettings';
import { setConsent } from '../analytics/consent';
import { setStatsConsent } from '../analytics/statsConsent';
import { stopMatomo } from '../analytics/matomo';
import { aymFetch } from '../identity/handshake';
import { parseVoucherInput } from '../shop/qrScanner';
import { isIndividualSchoolCodes } from '../settings/schoolVoucherMode';
import { redeemForActiveProfile, redeemOutcomeMessage } from '../shop/redeemForActiveProfile';
import VoucherCodeEntry from '../shop/VoucherCodeEntry';
import { getActiveProfileId } from '../profile/profileStorage';
import { updateProfileMeta, setProfilePin } from '../profile/profileIndex';
import ParentGateDialog from '../components/ParentGateDialog';

type Step = 'legal' | 'code' | 'access' | 'done';

function CloseButton({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('adult');
  return (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={onClose}
        aria-label={t('wizard.closeLabel')}
        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors text-lg"
      >
        ✕
      </button>
    </div>
  );
}

function activateEducationMode() {
  saveSettings({ educationMode: true, dailyLockEnabled: false, unlockPerWeek: 5 });
  setConsent(false);
  // Nutzungsstatistik auf Schulgeräten immer aus
  setStatsConsent(false);
  stopMatomo();
}

function getStartStep(): Step {
  if (!isParentSetupDone()) return 'legal';
  if (isIndividualSchoolCodes()) {
    if (!loadSettings().educationMode) return 'access';
  } else if (!loadSettings().schoolVoucherId) {
    return 'access';
  }
  if (!hasParentPasscode()) return 'code';
  return 'done';
}

export default function SchoolSetupWizard() {
  const { t } = useTranslation('adult');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillCode = searchParams.get('code') ?? '';

  const [step, setStep] = useState<Step>(getStartStep);
  const [legalChecked, setLegalChecked] = useState(false);
  const [agbChecked, setAgbChecked] = useState(false);
  const individual = isIndividualSchoolCodes();

  const [codeInput, setCodeInput] = useState('');
  const [codeRepeat, setCodeRepeat] = useState('');
  const [codeError, setCodeError] = useState('');
  const [codeBusy, setCodeBusy] = useState(false);

  const [voucherInput, setVoucherInput] = useState(prefillCode);
  const [voucherError, setVoucherError] = useState('');
  const [voucherBusy, setVoucherBusy] = useState(false);
  const [voucherSuccess, setVoucherSuccess] = useState(false);
  const [remainingUses, setRemainingUses] = useState<number | null>(null);

  // Erstes Kinderprofil (Einzel-Codes): Name + PIN für das Profil, das den
  // Einrichtungs-Code bekommen hat
  const [firstName, setFirstName] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [firstPinRepeat, setFirstPinRepeat] = useState('');
  const [firstError, setFirstError] = useState('');
  const [firstBusy, setFirstBusy] = useState(false);
  const [firstSkipped, setFirstSkipped] = useState(false);
  // Nur direkt nach dem Einlösen des Einrichtungs-Codes das erste Profil benennen
  const [setupCodeRedeemed, setSetupCodeRedeemed] = useState(false);
  // "Fertig"-Bildschirm auf einem schon eingerichteten Gerät nur nach
  // Verwaltungspasswort zeigen (oder direkt nach dem Festlegen in dieser Sitzung)
  const [doneUnlocked, setDoneUnlocked] = useState(false);

  const close = () => navigate(-1);

  async function handleSetupCode(voucherId: string) {
    setVoucherBusy(true);
    setVoucherError('');
    try {
      const outcome = await redeemForActiveProfile(voucherId);
      if (outcome.kind !== 'ok') {
        setVoucherError(redeemOutcomeMessage(outcome) ?? '');
        return;
      }
      activateEducationMode();
      setSetupCodeRedeemed(true);
      setDoneUnlocked(true);
      setStep(hasParentPasscode() ? 'done' : 'code');
    } finally {
      setVoucherBusy(false);
    }
  }

  async function handleFirstProfileSubmit() {
    setFirstError('');
    const name = firstName.trim();
    if (!name) { setFirstError('Bitte einen Namen eingeben.'); return; }
    if (!/^\d{4}$/.test(firstPin)) { setFirstError('Die PIN muss aus 4 Ziffern bestehen.'); return; }
    if (firstPin !== firstPinRepeat) { setFirstError('Die PINs stimmen nicht überein.'); return; }
    const profileId = getActiveProfileId();
    if (!profileId) { setFirstError('Kein Profil gefunden. Bitte die Seite neu laden.'); return; }
    setFirstBusy(true);
    try {
      updateProfileMeta(profileId, { displayName: name });
      await setProfilePin(profileId, firstPin);
      navigate('/stories');
    } finally {
      setFirstBusy(false);
    }
  }

  function advanceToAccess() {
    markParentSetupDone();
    setStep('access');
  }

  async function handleCodeSubmit() {
    setCodeError('');
    if (codeInput.length < 6) { setCodeError(t('parent.errorTooShort')); return; }
    if (codeInput !== codeRepeat) { setCodeError(t('parent.errorMismatch')); return; }
    setCodeBusy(true);
    try {
      const ok = await setParentPasscode(codeInput);
      if (!ok) { setCodeError(t('parent.errorTooShort')); return; }
      setParentUnlockedForMinutes(10);
      setDoneUnlocked(true);
      setStep('done');
    } finally {
      setCodeBusy(false);
    }
  }

  async function handleVoucherSubmit() {
    const id = parseVoucherInput(voucherInput);
    if (!id) { setVoucherError(t('wizard.access.errorInvalid')); return; }
    setVoucherBusy(true);
    setVoucherError('');
    try {
      const body = JSON.stringify({ voucherId: id });
      const res = await aymFetch('/api/v1/extension/aym-vision/voucher/validate', { method: 'POST', body });
      if (res.status === 404) { setVoucherError(t('wizard.access.errorNotFound')); return; }
      if (!res.ok) { setVoucherError(t('wizard.access.errorGeneric')); return; }
      const data = await res.json();
      if (!data.valid) { setVoucherError('Alle Lizenzen dieses Codes sind bereits vergeben.'); return; }
      saveSettings({ schoolVoucherId: id });
      activateEducationMode();
      setRemainingUses(data.remainingUses ?? null);
      setVoucherSuccess(true);
    } catch {
      setVoucherError(t('wizard.access.errorNetwork'));
    } finally {
      setVoucherBusy(false);
    }
  }

  // ── Legal ──────────────────────────────────────────────────────────────────
  if (step === 'legal') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
        <div className="w-full max-w-md space-y-6">
          <CloseButton onClose={close} />
          <div className="text-center">
            <div className="text-5xl mb-3">🏫</div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {t('schoolWizard.legal.title')}
            </h1>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              {individual
                ? 'Code von der Code-Karte eingeben und Verwaltungspasswort festlegen. Dauert nur wenige Minuten.'
                : t('schoolWizard.legal.subtitle')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4 space-y-3">
            {individual ? (
              <>
                <div className="flex items-start gap-3">
                  <span className="text-lg shrink-0">🎟️</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Code eingeben</div>
                    <div className="text-xs text-slate-500">
                      Einen Code von den Code-Karten scannen oder abtippen. Er gilt für das erste Kinderprofil auf diesem Gerät.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-lg shrink-0">🔑</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Verwaltungspasswort festlegen</div>
                    <div className="text-xs text-slate-500">
                      Am besten auf allen Geräten der Klasse gleich — damit legen Sie später weitere Kinderprofile an.
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <span className="text-lg shrink-0">🔑</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {t('schoolWizard.legal.step1Title')}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t('schoolWizard.legal.step1Body')}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-lg shrink-0">🎟️</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {t('schoolWizard.legal.step2Title')}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t('schoolWizard.legal.step2Body')}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Datenschutz-Hinweis (wie beim Einlösen für Familien) */}
          <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-xs text-sky-900 leading-relaxed space-y-1.5">
            <p>
              🔖 Der Abschluss jedes Kapitels wird wie ein Lesezeichen auf unseren Servern gespeichert —
              damit bei Geräteverlust oder -wechsel genau dort weitergemacht werden kann. Jedes Kinderprofil
              erhält dazu 24 Sicherungswörter, die den Zugang sichern (als Sicherungsblatt im Verwaltungsbereich).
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
              checked={legalChecked}
              onChange={e => setLegalChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
            />
            <span className="text-sm text-slate-700 leading-snug">
              {individual
                ? 'Ich richte dieses Gerät im Auftrag einer Bildungseinrichtung ein.'
                : t('schoolWizard.legal.legalConfirm')}
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={agbChecked}
              onChange={e => setAgbChecked(e.target.checked)}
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
            disabled={!legalChecked || !agbChecked}
            onClick={advanceToAccess}
            className="w-full py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm hover:bg-teal-700 disabled:opacity-40 transition-colors"
          >
            {t('wizard.next')}
          </button>
        </div>
      </div>
    );
  }

  // ── Code ───────────────────────────────────────────────────────────────────
  if (step === 'code') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
        <div className="w-full max-w-sm space-y-5">
          <CloseButton onClose={close} />
          <div className="text-center">
            <div className="text-4xl mb-2">🔑</div>
            <h1 className="text-2xl font-extrabold text-slate-900">{t('wizard.code.title')}</h1>
            <p className="mt-1 text-sm text-slate-500">{t('wizard.code.subtitle')}</p>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">{t('parent.passLabel')}</label>
              <input
                type="password"
                value={codeInput}
                onChange={e => { setCodeInput(e.target.value); setCodeError(''); }}
                placeholder={t('parent.passPlaceholder')}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-teal-300"
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">{t('parent.passLabel2')}</label>
              <input
                type="password"
                value={codeRepeat}
                onChange={e => { setCodeRepeat(e.target.value); setCodeError(''); }}
                placeholder={t('parent.passPlaceholder2')}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-teal-300"
                autoComplete="new-password"
                onKeyDown={e => { if (e.key === 'Enter') handleCodeSubmit(); }}
              />
            </div>
            {codeError && <p className="text-sm text-red-600">{codeError}</p>}
          </div>
          <button
            type="button"
            disabled={!codeInput || !codeRepeat || codeBusy}
            onClick={handleCodeSubmit}
            className="w-full py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm hover:bg-teal-700 disabled:opacity-40 transition-colors"
          >
            {codeBusy ? '…' : t('wizard.next')}
          </button>
        </div>
      </div>
    );
  }

  // ── Zugang ─────────────────────────────────────────────────────────────────
  // Einzel-Codes: Die Lehrkraft scannt bei der Einrichtung einen Code.
  // Er wird sofort eingelöst (= geprüft) und gehört zum ersten Kinderprofil.
  if (step === 'access' && isIndividualSchoolCodes()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <CloseButton onClose={close} />
          <div className="text-center">
            <div className="text-4xl mb-2">🎟️</div>
            <h1 className="text-2xl font-extrabold text-slate-900">Code eingeben</h1>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Bitte einen Code von der Code-Karte scannen oder abtippen.
              Er gilt für das erste Kinderprofil auf diesem Gerät.
            </p>
          </div>
          <VoucherCodeEntry
            onCode={(id) => void handleSetupCode(id)}
            busy={voucherBusy}
            error={voucherError || null}
            onInputChange={() => setVoucherError('')}
          />
        </div>
      </div>
    );
  }

  if (step === 'access') {
    if (voucherSuccess) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
          <div className="w-full max-w-md space-y-5">
            <CloseButton onClose={close} />
            <div className="text-6xl text-center">🎉</div>
            <h2 className="text-2xl font-extrabold text-slate-900 text-center">{t('wizard.voucherSuccess.title')}</h2>
            {remainingUses !== null && (
              <p className="text-sm text-teal-700 font-semibold text-center bg-teal-50 rounded-xl px-4 py-2">
                {remainingUses} Lizenz{remainingUses !== 1 ? 'en' : ''} verfügbar
              </p>
            )}
            <p className="text-sm text-slate-500 text-center">Profile werden beim Anlegen automatisch mit einer Lizenz verknüpft.</p>
            <button
              type="button"
              onClick={() => setStep('code')}
              className="w-full py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm hover:bg-teal-700 transition-colors"
            >
              {t('wizard.next')}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <CloseButton onClose={close} />
          <div className="text-center">
            <div className="text-4xl mb-2">🎟️</div>
            <h1 className="text-2xl font-extrabold text-slate-900">{t('wizard.access.title')}</h1>
          </div>
          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 space-y-3">
            <div className="text-sm font-semibold text-teal-900">{t('wizard.access.voucherLabel')}</div>
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherInput}
                onChange={e => { setVoucherInput(e.target.value); setVoucherError(''); }}
                placeholder={t('wizard.access.voucherPlaceholder')}
                className="flex-1 border border-slate-300 rounded-xl px-3 py-2.5 text-[16px] font-mono focus:outline-none focus:ring-2 focus:ring-teal-300"
                autoCapitalize="characters"
              />
              <button
                type="button"
                onClick={handleVoucherSubmit}
                disabled={!voucherInput.trim() || voucherBusy}
                className="shrink-0 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-teal-700 disabled:opacity-40 transition-colors"
              >
                {voucherBusy ? '…' : t('wizard.access.redeem')}
              </button>
            </div>
            {voucherError && <p className="text-xs text-red-600">{voucherError}</p>}
          </div>
        </div>
      </div>
    );
  }

  // ── Schon eingerichtetes Gerät: erst Verwaltungspasswort ──────────────────
  if (step === 'done' && !doneUnlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
        <div className="w-full max-w-md text-center space-y-2">
          <div className="text-4xl">🔒</div>
          <h1 className="text-2xl font-extrabold text-slate-900">Gerät ist bereits eingerichtet</h1>
          <p className="text-sm text-slate-500">Bitte das Verwaltungspasswort eingeben.</p>
        </div>
        <ParentGateDialog
          open
          onClose={close}
          onUnlocked={() => setDoneUnlocked(true)}
        />
      </div>
    );
  }

  // ── Erstes Kinderprofil (Einzel-Codes) ────────────────────────────────────
  if (isIndividualSchoolCodes() && setupCodeRedeemed && !firstSkipped) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
        <div className="w-full max-w-sm space-y-5">
          <div className="text-center">
            <div className="text-4xl mb-2">✅</div>
            <h1 className="text-2xl font-extrabold text-slate-900">Gerät ist eingerichtet</h1>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Jetzt das <strong>erste Kinderprofil</strong> einrichten. Es ist mit dem eben
              eingegebenen Code bereits freigeschaltet. Für jedes weitere Kind:
              „+ Neues Profil“ und einen neuen Code.
            </p>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Tipp: Wenn alle Profile angelegt sind, im Verwaltungsbereich die
              „Sicherungsblätter als PDF“ erstellen.
            </p>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Name des Profils</label>
              <input
                type="text"
                value={firstName}
                maxLength={20}
                onChange={(e) => { setFirstName(e.target.value); setFirstError(''); }}
                placeholder="z. B. Vorname oder Spitzname"
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-teal-300"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">PIN für das Kind (4 Ziffern)</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={firstPin}
                onChange={(e) => { setFirstPin(e.target.value.replace(/\D/g, '')); setFirstError(''); }}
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
                value={firstPinRepeat}
                onChange={(e) => { setFirstPinRepeat(e.target.value.replace(/\D/g, '')); setFirstError(''); }}
                onKeyDown={(e) => { if (e.key === 'Enter') void handleFirstProfileSubmit(); }}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-[16px] tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-300"
                autoComplete="off"
              />
            </div>
            {firstError && <p className="text-sm text-red-600">{firstError}</p>}
          </div>
          <button
            type="button"
            disabled={firstBusy}
            onClick={() => void handleFirstProfileSubmit()}
            className="w-full py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm hover:bg-teal-700 disabled:opacity-40 transition-colors"
          >
            {firstBusy ? '…' : 'Profil speichern und starten →'}
          </button>
          <button
            type="button"
            onClick={() => setFirstSkipped(true)}
            className="w-full text-sm text-slate-400 hover:text-slate-600 text-center"
          >
            Später einrichten
          </button>
        </div>
      </div>
    );
  }

  // ── Done ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <div className="text-4xl">✅</div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('schoolWizard.done.title')}</h1>
          <p className="text-sm text-slate-500 leading-relaxed">{t('schoolWizard.done.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/stories', { state: { showProfileSwitcher: true } })}
          className="w-full py-3 rounded-2xl bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors"
        >
          Profile einrichten →
        </button>
        <button
          type="button"
          onClick={() => navigate('/adult-settings')}
          className="w-full py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 font-semibold text-sm hover:bg-slate-50 transition-colors"
        >
          Zum Verwaltungsbereich →
        </button>
      </div>
    </div>
  );
}
