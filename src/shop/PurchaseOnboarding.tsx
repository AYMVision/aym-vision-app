// src/shop/PurchaseOnboarding.tsx
// Einmaliges Onboarding nach Kauf oder Einlösung:
// 1. Wer richtet ein? (Sorgeberechtigt / Volljährig nicht-SB / Einrichtung)
// 2. Bonusfunktionen: Belastungsschutz + Lernstand + Qualitätssicherung (nur Sorgeberechtigte)
// 3. Passcode einrichten
// 4. Nicht-Sorgeberechtigte: Hinweis zur Übergabe an Sorgeberechtigte

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import { hasParentPasscode, setParentPasscode, setParentUnlockedForMinutes } from '../settings/parentLock';
import {
  setGuardianConfirmed,
  setSafetyConsent,
  isSafetyConsentGiven,
  setLearningTraceVisible,
  isLearningTraceVisible,
  setSetupRole,
  setPendingTakeover,
} from '../settings/safetyConsent';
import { setConsent, getConsentStatus } from '../analytics/consent';
import { setStatsConsent, shouldAskForStats } from '../analytics/statsConsent';
import { loadMatomoIfAllowed, trackConsentGranted } from '../analytics/matomo';
import { loadIdentity } from '../identity/storage';
import { BackupPrompt } from '../identity/BackupPrompt';

type GuardianType = 'guardian' | 'nonguardian';

type Screen =
  | { kind: 'guardian-select' }
  | { kind: 'passcode-setup'; guardianType: GuardianType }
  | { kind: 'bonus-options'; guardianType: GuardianType }
  | { kind: 'nonguardian-hint' }
  | { kind: 'backup-words' };

interface Props {
  includeGuardianSelect: boolean;
  initialGuardianType?: GuardianType;
  onComplete: () => void;
}

export function PurchaseOnboarding({ includeGuardianSelect, initialGuardianType, onComplete }: Props) {
  const { t } = useTranslation('adult');
  const navigate = useNavigate();
  const needsPasscode = !hasParentPasscode();

  const [screen, setScreen] = useState<Screen>(() => {
    const gt = initialGuardianType ?? 'guardian';
    if (includeGuardianSelect) return { kind: 'guardian-select' };
    if (needsPasscode) return { kind: 'passcode-setup', guardianType: gt };
    if (gt === 'nonguardian') return { kind: 'nonguardian-hint' };
    return { kind: 'bonus-options', guardianType: gt };
  });

  const [belastungsschutzOn, setBelastungsschutzOn] = useState(() => isSafetyConsentGiven());
  const [lernstandOn, setLernstandOn] = useState(() => isLearningTraceVisible());
  const [analyticsOn, setAnalyticsOn] = useState(() => getConsentStatus() === 'granted');
  // Nutzungsstatistik (Matomo): nur fragen, wenn auf diesem Gerät noch nicht entschieden
  const [askStats] = useState(() => shouldAskForStats());
  const [statsOn, setStatsOn] = useState(false);

  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [passErr, setPassErr] = useState('');
  const [busy, setBusy] = useState(false);

  const identity = loadIdentity();
  const backupDone = identity?.backupConfirmedAt != null;

  function advanceFromBonus() {
    setSafetyConsent(belastungsschutzOn);
    setLearningTraceVisible(lernstandOn);
    setConsent(analyticsOn);
    if (askStats) {
      setStatsConsent(statsOn);
      if (statsOn && loadMatomoIfAllowed()) trackConsentGranted('Einrichtung');
    }
    onComplete();
  }

  async function handlePasscodeSubmit(guardianType: GuardianType) {
    if (pass.trim().length < 6) {
      setPassErr(t('purchaseOnboarding.passcodeSetup.errorTooShort'));
      return;
    }
    if (pass.trim() !== pass2.trim()) {
      setPassErr(t('purchaseOnboarding.passcodeSetup.errorMismatch'));
      return;
    }
    setBusy(true);
    try {
      const ok = await setParentPasscode(pass.trim());
      if (!ok) {
        setPassErr(t('purchaseOnboarding.passcodeSetup.errorTooShort'));
        return;
      }
      setParentUnlockedForMinutes(10);
      if (guardianType === 'nonguardian') {
        setScreen({ kind: 'nonguardian-hint' });
      } else {
        setScreen({ kind: 'bonus-options', guardianType });
      }
    } finally {
      setBusy(false);
    }
  }

  // ── guardian-select ──────────────────────────────────────────────────────
  if (screen.kind === 'guardian-select') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-4">👤</div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {t('purchaseOnboarding.guardianSelect.title')}
            </h1>
          </div>
          <div className="space-y-3">

            {/* Sorgeberechtigt */}
            <button
              type="button"
              onClick={() => {
                setGuardianConfirmed(true);
                setSetupRole('guardian');
                if (needsPasscode) {
                  setScreen({ kind: 'passcode-setup', guardianType: 'guardian' });
                } else {
                  setScreen({ kind: 'bonus-options', guardianType: 'guardian' });
                }
              }}
              className="w-full text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-teal-400 hover:bg-teal-50 active:scale-[0.98] transition-all"
            >
              <p className="font-bold text-slate-900">{t('purchaseOnboarding.guardianSelect.guardianLabel')}</p>
              <p className="text-sm text-slate-500 mt-1">
                {t('purchaseOnboarding.guardianSelect.guardianSub')}
              </p>
            </button>

            {/* Volljährig, nicht sorgeberechtigt */}
            <button
              type="button"
              onClick={() => {
                setGuardianConfirmed(false);
                setSetupRole('nonguardian');
                setPendingTakeover(true);
                if (needsPasscode) {
                  setScreen({ kind: 'passcode-setup', guardianType: 'nonguardian' });
                } else {
                  setScreen({ kind: 'nonguardian-hint' });
                }
              }}
              className="w-full text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-teal-400 hover:bg-teal-50 active:scale-[0.98] transition-all"
            >
              <p className="font-bold text-slate-900">
                {t('purchaseOnboarding.guardianSelect.nonguardianLabel')}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                {t('purchaseOnboarding.guardianSelect.nonguardianSub')}
              </p>
            </button>

            {/* Einrichtung */}
            <button
              type="button"
              onClick={() => {
                setSetupRole('institution');
                navigate('/anfrage');
              }}
              className="w-full text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-teal-400 hover:bg-teal-50 active:scale-[0.98] transition-all"
            >
              <p className="font-bold text-slate-900">
                {t('purchaseOnboarding.guardianSelect.institutionLabel')}
              </p>
            </button>

          </div>
        </div>
      </div>
    );
  }

  // ── bonus-options (nur Sorgeberechtigte) ─────────────────────────────────
  if (screen.kind === 'bonus-options') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-start px-4 py-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-4">✨</div>
            <h1 className="text-2xl font-extrabold text-slate-900">{t('purchaseOnboarding.bonusOptions.title')}</h1>
            <p className="mt-2 text-sm text-slate-500">
              {t('purchaseOnboarding.bonusOptions.subtitle')}
            </p>
          </div>

          <p className="text-xs text-slate-500 text-center">
            <Link
              to="/datenschutzhinweise"
              className="underline text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
            >
              Datenschutzhinweise für Sorgeberechtigte
            </Link>
          </p>

          {/* Belastungsschutz */}
          <ConsentToggle
            title={t('purchaseOnboarding.bonusOptions.belastungsschutz.title')}
            subtitle={t('purchaseOnboarding.bonusOptions.belastungsschutz.subtitleGuardian')}
            moreInfo={t('purchaseOnboarding.bonusOptions.belastungsschutz.moreInfo')}
            details={t('purchaseOnboarding.bonusOptions.belastungsschutz.details')}
            value={belastungsschutzOn}
            onChange={setBelastungsschutzOn}
          />

          {/* Lernstand */}
          <ConsentToggle
            title={t('purchaseOnboarding.bonusOptions.lernstand.title')}
            subtitle={t('purchaseOnboarding.bonusOptions.lernstand.subtitle')}
            moreInfo={t('purchaseOnboarding.bonusOptions.lernstand.moreInfo')}
            details={t('purchaseOnboarding.bonusOptions.lernstand.details')}
            value={lernstandOn}
            onChange={setLernstandOn}
          />

          {/* Qualitätssicherung */}
          <ConsentToggle
            title={t('purchaseOnboarding.bonusOptions.analytics.title')}
            subtitle={t('purchaseOnboarding.bonusOptions.analytics.subtitle')}
            moreInfo={t('purchaseOnboarding.bonusOptions.analytics.moreInfo')}
            details={t('purchaseOnboarding.bonusOptions.analytics.details')}
            value={analyticsOn}
            onChange={setAnalyticsOn}
          />

          {/* Nutzungsstatistik (Matomo) – nur wenn noch nicht entschieden */}
          {askStats && (
            <ConsentToggle
              title="Nutzungsstatistik"
              subtitle="Zählen, welche Seiten der App genutzt werden – auch wenn Ihr Kind auf diesem Gerät spielt."
              moreInfo="Mehr Informationen"
              details="Ohne Cookies, ohne Namen, mit gekürzter IP-Adresse, auf unserem eigenen Server in Deutschland (Matomo). Gezählt werden Seitenaufrufe und einzelne Aktionen wie „Kapitel abgeschlossen“. Die Einstellung gilt für dieses Gerät und kann im Verwaltungsbereich unter Qualitätssicherung jederzeit geändert werden."
              value={statsOn}
              onChange={setStatsOn}
            />
          )}

          <p className="text-xs text-slate-400 text-center px-2">
            {t('purchaseOnboarding.bonusOptions.footer')}
          </p>

          <button
            type="button"
            onClick={advanceFromBonus}
            className="w-full py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 active:scale-[0.97] transition-all"
          >
            {t('purchaseOnboarding.bonusOptions.cta')}
          </button>
        </div>
      </div>
    );
  }

  // ── passcode-setup ────────────────────────────────────────────────────────
  if (screen.kind === 'passcode-setup') {
    const gt = screen.guardianType;
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h1 className="text-2xl font-extrabold text-slate-900">{t('purchaseOnboarding.passcodeSetup.title')}</h1>
            <p className="mt-2 text-sm text-slate-600">
              {t('purchaseOnboarding.passcodeSetup.subtitle')}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                {t('purchaseOnboarding.passcodeSetup.passLabel')}
              </label>
              <input
                type="password"
                value={pass}
                onChange={e => { setPass(e.target.value); setPassErr(''); }}
                placeholder={t('purchaseOnboarding.passcodeSetup.passPlaceholder')}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-300"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">{t('purchaseOnboarding.passcodeSetup.passLabel2')}</label>
              <input
                type="password"
                value={pass2}
                onChange={e => { setPass2(e.target.value); setPassErr(''); }}
                placeholder={t('purchaseOnboarding.passcodeSetup.passPlaceholder2')}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-300"
              />
            </div>
            {passErr && <p className="text-sm text-red-600">{passErr}</p>}
          </div>

          <button
            type="button"
            onClick={() => handlePasscodeSubmit(gt)}
            disabled={busy}
            className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-60 active:scale-[0.97] transition-all"
          >
            {busy ? t('purchaseOnboarding.passcodeSetup.busy') : t('purchaseOnboarding.passcodeSetup.cta')}
          </button>
        </div>
      </div>
    );
  }

  // ── backup-words (aus nonguardian-hint heraus) ────────────────────────────
  if (screen.kind === 'backup-words') {
    return (
      <BackupPrompt
        onDone={() => setScreen({ kind: 'nonguardian-hint' })}
        onCancel={() => setScreen({ kind: 'nonguardian-hint' })}
      />
    );
  }

  // ── nonguardian-hint ──────────────────────────────────────────────────────
  if (screen.kind === 'nonguardian-hint') {
    const lockedNote = t('purchaseOnboarding.nonguardianHint.lockedNote');
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-start px-4 py-8">
        <div className="w-full max-w-md space-y-4">
          <div className="text-center">
            <div className="text-5xl mb-3">🔒</div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {t('purchaseOnboarding.nonguardianHint.title')}
            </h1>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              {t('purchaseOnboarding.nonguardianHint.intro')}
            </p>
          </div>

          {/* Gesperrte Bonusfunktionen */}
          <div className="space-y-2 opacity-60">
            <LockedConsentCard
              title={t('purchaseOnboarding.bonusOptions.belastungsschutz.title')}
              subtitle={t('purchaseOnboarding.bonusOptions.belastungsschutz.subtitleGuardian')}
              lockedNote={lockedNote}
            />
            <LockedConsentCard
              title={t('purchaseOnboarding.bonusOptions.lernstand.title')}
              subtitle={t('purchaseOnboarding.bonusOptions.lernstand.subtitle')}
              lockedNote={lockedNote}
            />
            <LockedConsentCard
              title={t('purchaseOnboarding.bonusOptions.analytics.title')}
              subtitle={t('purchaseOnboarding.bonusOptions.analytics.subtitle')}
              lockedNote={lockedNote}
            />
          </div>

          {/* Übergabe-Hinweis */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 leading-relaxed">
            {t('purchaseOnboarding.nonguardianHint.handoverInfo')}
          </div>

          {/* Backup-Warnung */}
          {!backupDone && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
              <p className="text-sm font-semibold text-amber-900">
                {t('purchaseOnboarding.nonguardianHint.backupWarning')}
              </p>
              <button
                type="button"
                onClick={() => setScreen({ kind: 'backup-words' })}
                className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-sm font-bold hover:bg-amber-700 active:scale-[0.98] transition-all"
              >
                {t('purchaseOnboarding.nonguardianHint.backupCta')}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onComplete}
            className="w-full py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 active:scale-[0.97] transition-all"
          >
            {t('purchaseOnboarding.nonguardianHint.cta')}
          </button>
        </div>
      </div>
    );
  }

  return null;
}

// ── Locked (read-only) card for nonguardian-hint screen ──────────────────────

function LockedConsentCard({
  title,
  subtitle,
  lockedNote,
}: {
  title: string;
  subtitle: string;
  lockedNote: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-900 text-sm">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        {/* Toggle — gesperrt, immer AUS */}
        <div className="shrink-0 h-7 w-12 rounded-full bg-slate-200 border-2 border-slate-300 relative pointer-events-none">
          <span className="block h-4 w-4 rounded-full bg-white shadow absolute top-0.5 left-1" />
        </div>
      </div>
      <p className="text-xs text-slate-400 flex items-center gap-1">
        <span>🔒</span>
        <span>{lockedNote}</span>
      </p>
    </div>
  );
}

// ── Shared toggle component ───────────────────────────────────────────────────

function ConsentToggle({
  title,
  subtitle,
  moreInfo,
  details,
  value,
  onChange,
}: {
  title: string;
  subtitle: string;
  moreInfo: string;
  details: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={value}
          onClick={() => onChange(!value)}
          className={[
            'relative shrink-0 mt-0.5 h-7 w-12 rounded-full border-2 transition-colors focus:outline-none',
            value ? 'bg-teal-500 border-teal-500' : 'bg-slate-200 border-slate-300',
          ].join(' ')}
        >
          <span
            className={[
              'block h-4 w-4 rounded-full bg-white shadow transition-transform',
              value ? 'translate-x-6 translate-y-0.5' : 'translate-x-1 translate-y-0.5',
            ].join(' ')}
          />
        </button>
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer text-teal-700 font-semibold hover:underline">
          {moreInfo}
        </summary>
        <p className="mt-2 text-slate-500 leading-relaxed">{details}</p>
      </details>
    </div>
  );
}
