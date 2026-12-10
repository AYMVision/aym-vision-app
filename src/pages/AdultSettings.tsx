// src/pages/AdultSettings.tsx
import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react';
import AvatarLookCircle from '../components/AvatarLookCircle';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useIdentity } from '../identity/useIdentity';
import { BackupPrompt } from '../identity/BackupPrompt';

import Layout from '../components/Layout';

import { loadSettings, saveSettings, isEducationMode, type OwlMode } from '../settings/appSettings';
import { enableReminders, disableReminders, getReminderCapability, getReminderHint } from '../notifications/reminderService';
import {
  hasParentPasscode,
  isParentUnlocked,
  lockParentNow,
  resetParentPasscode,
  setParentPasscode,
  setParentUnlockedForMinutes,
  verifyParentPasscode,
} from '../settings/parentLock';

import { getEntitlements, shouldBypassPaywall } from '../gating/entitlements';
import { applyUnlockCode } from '../gating/unlockCodes';
import { isSeasonOwnedLocally, refreshOwnership } from '../shop/ownership';
import { aymFetch } from '../identity/handshake';
import { parseVoucherInput } from '../shop/qrScanner';
import { loadIdentity } from '../identity/storage';
import { canOpenTestSettings } from '../settings/testAccess';
import { resetChildData, deleteAllData, resetProfileById } from '../common/resetAym';
import {
  loadProfilesIndex,
  clearProfilePin,
  setProfilePin,
  type ProfileMeta,
} from '../profile/profileIndex';
import { getActiveProfileId } from '../profile/profileStorage';
import { loadProfileForId } from '../profile/storage';
import { exportBackup, importBackup } from '../common/backupRestore';
import TransferExportPanel from '../components/TransferExportPanel';
import TransferImportPanel from '../components/TransferImportPanel';
import { RestoreIdentityModal } from '../identity/RestoreIdentityModal';
import BackupSheetsPanel from '../components/BackupSheetsPanel';
import { hasDiaryPin, resetDiaryPin } from '../diary/diaryPin';
import { getConsentStatus, setConsent } from '../analytics/consent';
import {
  isGuardianConfirmed,
  isSafetyConsentGiven,
  getSafetyConsentDate,
  isSafetyCheckActive,
  setGuardianConfirmed,
  setSafetyConsent,
  revokeAllConsents,
  isPendingTakeover,
  setPendingTakeover,
  setSetupRole,
  isLearningTraceVisible,
  setLearningTraceVisible,
} from '../settings/safetyConsent';
import { getDecisionCount, clearAnalytics } from '../analytics/analyticsStore';
import { shareOrDownloadAnalytics } from '../analytics/analyticsExport';

import {
  aggregateDimensionScoresForProfileId,
  totalItemResponseCountForProfileId,
} from '../story-v02/runtime/storyScoreAggregator';
import { DIMENSION_META } from '../story-v02/types/dimensionMeta';
import { clearAllStoryV02Responses } from '../story-v02/runtime/storyResponseStore';
import type { StoryDimensionId } from '../story-v02/types/measurementTypes';
import { useProfile } from '../profile/useProfile';
import { THEME_META, THEME_ORDER } from '../competencies/themeMeta';
import { getThemeStickerThreshold } from '../progress/rewardCatalog';

type LocationState = {
  backTo?: string;
  openSection?: string;
} | null;

type AccordionSectionId =
  | 'overview'
  | 'purchase'
  | 'manage'
  | 'safety'
  | 'analytics'
  | 'transparency'
  | 'protection'
  | 'danger';

function AccordionSection({
  title,
  subtitle,
  badge,
  open,
  onToggle,
  children,
  tone = 'default',
}: {
  title: string;
  subtitle: string;
  badge?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  tone?: 'default' | 'danger';
}) {
  const wrapperClass =
    tone === 'danger'
      ? 'border-red-200 bg-white'
      : 'border-slate-200 bg-white';

  const headerHoverClass =
    tone === 'danger'
      ? 'hover:bg-red-50/60'
      : 'hover:bg-slate-50';

  const iconWrapClass =
    tone === 'danger'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-slate-50 text-slate-700 border-slate-200';

  const badgeClass =
    tone === 'danger'
      ? 'border-red-200 bg-red-50 text-red-700'
      : 'border-slate-200 bg-slate-50 text-slate-600';

  return (
    <section className={`rounded-2xl border shadow-sm ${wrapperClass}`}>
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left transition sm:px-6 ${headerHoverClass}`}
        aria-expanded={open}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">{title}</h2>
            {badge ? (
              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
                {badge}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>

        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm transition ${iconWrapClass} ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {open ? <div className="border-t border-slate-100 px-5 py-5 sm:px-6 sm:py-6">{children}</div> : null}
    </section>
  );
}

function getPinLockInfo(profileId: string): { locked: boolean; secondsLeft: number } {
  try {
    const raw = localStorage.getItem(`aym_pin_fail_${profileId}`);
    if (!raw) return { locked: false, secondsLeft: 0 };
    const data = JSON.parse(raw) as { attempts: number; lockedUntil: number };
    const secondsLeft = Math.ceil((data.lockedUntil - Date.now()) / 1000);
    return secondsLeft > 0 ? { locked: true, secondsLeft } : { locked: false, secondsLeft: 0 };
  } catch { return { locked: false, secondsLeft: 0 }; }
}

function ProfileManagementSection() {
  const [profiles, setProfiles] = useState<ProfileMeta[]>(() => loadProfilesIndex());
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pinTarget, setPinTarget] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const activeId = getActiveProfileId();


  function handleDeleteProfile(id: string) {
    resetProfileById(id);
    setProfiles(loadProfilesIndex());
    setDeletingId(null);
  }

  function handleClearPin(id: string) {
    clearProfilePin(id);
    localStorage.removeItem(`aym_pin_fail_${id}`);
    setProfiles(loadProfilesIndex());
  }

  async function handleSetPin(id: string) {
    if (newPin.length < 4) { setPinMsg('Mindestens 4 Ziffern.'); return; }
    await setProfilePin(id, newPin);
    localStorage.removeItem(`aym_pin_fail_${id}`);
    setProfiles(loadProfilesIndex());
    setPinTarget(null);
    setNewPin('');
    setPinMsg('');
  }

  if (profiles.length === 0) return null;

  return (
    <div className="rounded-2xl border border-violet-100 bg-violet-50 p-5 space-y-4">
      <h3 className="text-base font-semibold text-violet-900">Profile verwalten</h3>
      <p className="text-sm text-slate-600">
        Hier kannst du die Kinder-Profile auf diesem Gerät verwalten, PINs zurücksetzen oder Profile löschen.
      </p>
      <div className="space-y-3">
        {profiles.map((p) => {
          const lockInfo = getPinLockInfo(p.id);
          return (
          <div key={p.id} className="rounded-xl border border-violet-100 bg-white p-4">
            <div className="flex items-center gap-3">
              <AvatarLookCircle avatarBaseId={p.avatarBaseId} size={40} alt={p.displayName} className="border border-slate-100 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  {p.displayName}
                  {p.id === activeId && (
                    <span className="text-xs font-normal text-violet-600 bg-violet-100 rounded-full px-2 py-0.5">aktiv</span>
                  )}
                </div>
                {p.pinHash && !lockInfo.locked && <div className="text-xs text-slate-400">🔒 PIN gesetzt</div>}
                {lockInfo.locked && (
                  <div className="text-xs text-red-600 font-semibold">
                    ⛔ Gesperrt — noch {lockInfo.secondsLeft < 60
                      ? `${lockInfo.secondsLeft} s`
                      : `${Math.ceil(lockInfo.secondsLeft / 60)} Min.`}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              {p.pinHash ? (
                <button
                  type="button"
                  onClick={() => handleClearPin(p.id)}
                  className="text-xs rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-600 hover:bg-slate-100"
                >
                  PIN zurücksetzen
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => { setPinTarget(p.id); setNewPin(''); setPinMsg(''); }}
                  className="text-xs rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-600 hover:bg-slate-100"
                >
                  PIN setzen
                </button>
              )}
              {deletingId === p.id ? (
                <div className="flex gap-2 items-center">
                  <span className="text-xs text-red-600">Wirklich löschen?</span>
                  <button type="button" onClick={() => handleDeleteProfile(p.id)} className="text-xs rounded-lg bg-red-100 border border-red-200 px-3 py-1.5 text-red-700 hover:bg-red-200">Ja, löschen</button>
                  <button type="button" onClick={() => setDeletingId(null)} className="text-xs text-slate-400 hover:text-slate-600">Abbrechen</button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setDeletingId(p.id)}
                  className="text-xs rounded-lg border border-red-100 bg-red-50 px-3 py-1.5 text-red-600 hover:bg-red-100"
                >
                  Profil löschen
                </button>
              )}
            </div>

            {pinTarget === p.id && (
              <div className="mt-3 flex gap-2 items-center">
                <input
                  type="number"
                  value={newPin}
                  onChange={(e) => { setNewPin(e.target.value.slice(0, 6)); setPinMsg(''); }}
                  placeholder="4–6 Ziffern"
                  className="w-32 rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
                />
                <button type="button" onClick={() => handleSetPin(p.id)} className="text-xs rounded-lg bg-violet-600 px-3 py-1.5 text-white hover:bg-violet-700">Setzen</button>
                <button type="button" onClick={() => setPinTarget(null)} className="text-xs text-slate-400 hover:text-slate-600">Abbrechen</button>
                {pinMsg && <span className="text-xs text-red-500">{pinMsg}</span>}
              </div>
            )}
          </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdultSettings() {
  const { t } = useTranslation(['adult', 'parents', 'stories', 'themes']);
  const location = useLocation();
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { needsBackup } = useIdentity();

  const locationState = (location.state as LocationState) ?? null;
  const backTo = locationState?.backTo || '/parents';

  const [showRestoreModal, setShowRestoreModal] = useState(false);

  const [owlMode, setOwlMode] = useState<OwlMode>(() => loadSettings().owlMode);
  const [remindersEnabled, setRemindersEnabled] = useState(() => loadSettings().remindersEnabled);
  const [unlockPerWeek, setUnlockPerWeek] = useState(() => loadSettings().unlockPerWeek);
  const [dailyLockEnabled, setDailyLockEnabled] = useState(() => loadSettings().dailyLockEnabled);
  const eduMode = isEducationMode();
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  });

  const [code, setCode] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusTone, setStatusTone] = useState<'neutral' | 'success' | 'error'>('neutral');

  const [refreshTick, setRefreshTick] = useState(0);
  const [passcode, setPasscode] = useState('');
  const [passcodeRepeat, setPasscodeRepeat] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [legalConfirmed, setLegalConfirmed] = useState(false);
  const [unlockBusy, setUnlockBusy] = useState(false);
  const [showRecoveryAdult, setShowRecoveryAdult] = useState(false);
  const [recoveryWordsAdult, setRecoveryWordsAdult] = useState('');
  const [recoveryErrAdult, setRecoveryErrAdult] = useState<string | null>(null);
  const [fromRecovery, setFromRecovery] = useState(false);
  const [learningTraceTick, setLearningTraceTick] = useState(0);
  const [wirkungProfiles] = useState<ProfileMeta[]>(() => loadProfilesIndex());
  const [wirkungProfileId, setWirkungProfileId] = useState<string>(
    () => getActiveProfileId() ?? loadProfilesIndex()[0]?.id ?? ''
  );
  const themePoints = useMemo(
    () => loadProfileForId(wirkungProfileId).progress?.themePoints ?? {},
    [wirkungProfileId]
  );
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  const [changeCurrentPass, setChangeCurrentPass] = useState('');
  const [changeNewPass, setChangeNewPass] = useState('');
  const [changeNewPassRepeat, setChangeNewPassRepeat] = useState('');
  const [changePassError, setChangePassError] = useState('');
  const [changePassSuccess, setChangePassSuccess] = useState(false);

  const [profileResetConfirmed, setProfileResetConfirmed] = useState(false);
  const [profileResetDone, setProfileResetDone] = useState(false);

  const [deleteAllStep, setDeleteAllStep] = useState<'idle' | 'confirm'>('idle');
  const [deleteAllConfirmed, setDeleteAllConfirmed] = useState(false);

  const [voucherCode, setVoucherCode] = useState('');
  const [voucherBusy, setVoucherBusy] = useState(false);
  const [voucherMsg, setVoucherMsg] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);
  const [voucherSuccess, setVoucherSuccess] = useState(false);
  const [showVoucherBackup, setShowVoucherBackup] = useState(false);
  const [showIdentityBackup, setShowIdentityBackup] = useState(false);

  const [diaryPinExists, setDiaryPinExists] = useState(() => hasDiaryPin());
  const [diaryPinResetDone, setDiaryPinResetDone] = useState(false);

  const [importStatus, setImportStatus] = useState<
    { ok: true; restoredKeys: number } | { ok: false; error: string } | null
  >(null);
  const [importBusy, setImportBusy] = useState(false);

  const [openSections, setOpenSections] = useState<Record<AccordionSectionId, boolean>>({
    overview: true,
    purchase: false,
    manage: false,
    safety: false,
    analytics: false,
    transparency: false,
    protection: false,
    danger: false,
  });

  // Safety consent state
  const [safetyGuardianCheck, setSafetyGuardianCheck] = useState(false);
  const [safetyConsentCheck, setSafetyConsentCheck] = useState(false);
  const [safetyToggleActive, setSafetyToggleActive] = useState(() => isSafetyCheckActive());
  const [safetyConsentDate] = useState(() => getSafetyConsentDate());
  const [revokeConfirmOpen, setRevokeConfirmOpen] = useState(false);
  const [safetyRefreshTick, setSafetyRefreshTick] = useState(0);
  const guardianConfirmed = isGuardianConfirmed();
  const safetyConsentGiven = isSafetyConsentGiven();

  const [consentStatus, setConsentStatus] = useState(() => getConsentStatus());
  const [decisionCount, setDecisionCount] = useState(() => getDecisionCount());
  const [shareStatus, setShareStatus] = useState<'idle' | 'sharing' | 'done' | 'error'>('idle');
  const [analyticsClearDone, setAnalyticsClearDone] = useState(false);

  // Takeover modal state
  const [takeoverOpen, setTakeoverOpen] = useState(false);
  const [takeoverStep, setTakeoverStep] = useState<1 | 2>(1);
  const [takeoverGuardianCheck, setTakeoverGuardianCheck] = useState(false);
  const [takeoverBelastungsschutz, setTakeoverBelastungsschutz] = useState(false);
  const [takeoverLernstand, setTakeoverLernstand] = useState(false);
  const [takeoverAnalytics, setTakeoverAnalytics] = useState(false);
  const [takeoverNewPass, setTakeoverNewPass] = useState('');
  const [takeoverNewPassRepeat, setTakeoverNewPassRepeat] = useState('');
  const [takeoverPassError, setTakeoverPassError] = useState('');
  const [takeoverBusy, setTakeoverBusy] = useState(false);
  const [takeoverDone, setTakeoverDone] = useState(false);

  useEffect(() => {
    const section = locationState?.openSection as AccordionSectionId | undefined;
    if (section && section in openSections) {
      setOpenSections((prev) => ({ ...prev, [section]: true }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveSettings({ owlMode });
  }, [owlMode]);

  useEffect(() => {
    saveSettings({ remindersEnabled });
  }, [remindersEnabled]);

  useEffect(() => {
    saveSettings({ unlockPerWeek });
  }, [unlockPerWeek]);

  useEffect(() => {
    saveSettings({ dailyLockEnabled });
  }, [dailyLockEnabled]);

  async function handleToggleReminders() {
    if (remindersEnabled) {
      await disableReminders();
      setRemindersEnabled(false);
    } else {
      const ok = await enableReminders();
      if (ok) {
        setRemindersEnabled(true);
        if ('Notification' in window) setNotifPermission(Notification.permission);
      } else {
        if ('Notification' in window) setNotifPermission(Notification.permission);
      }
    }
  }

  const modeLabel = useMemo(() => {
    if (owlMode === 'on') return t('adult:sections.ai.modes.on.title');
    if (owlMode === 'auto') return t('adult:sections.ai.modes.auto.title');
    return t('adult:sections.ai.modes.off.title');
  }, [owlMode, t]);

  const dimensionScores = useMemo(
    () => aggregateDimensionScoresForProfileId(wirkungProfileId),
    [learningTraceTick, wirkungProfileId]
  );
  const itemCount = useMemo(
    () => totalItemResponseCountForProfileId(wirkungProfileId),
    [learningTraceTick, wirkungProfileId]
  );

  const DIMENSION_ICONS: Record<StoryDimensionId, string> = {
    perspective: '👁️',
    judgement: '⚖️',
    self_regulation: '💪',
    responsibility: '🌍 ',
  };

  const DIMENSION_JSON_KEY: Record<StoryDimensionId, string> = {
    perspective: 'perspective',
    judgement: 'judgement',
    self_regulation: 'selfRegulation',
    responsibility: 'responsibility',
  };

  function toggleSection(sectionId: AccordionSectionId) {
    setOpenSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  }

  function handleDeleteLearningTrace() {
    clearAllStoryV02Responses();
    setDeleteConfirmed(true);
    setLearningTraceTick((v) => v + 1);
  }

  const entitlements = useMemo(() => getEntitlements(), [refreshTick]);
  const unlockedEpisodes = entitlements.unlockedEpisodes ?? [];

  const activeUnlockSummary = useMemo(() => {
    const parts: string[] = [];

    if (entitlements.bypassAll) {
      parts.push(t('adult:unlock.allUnlocked', { defaultValue: 'Alle Inhalte freigeschaltet' }));
    }

    if (entitlements.bypassUntil) {
      parts.push(
        t('adult:unlock.until', {
          defaultValue: 'Freigabe bis {{date}}',
          date: entitlements.bypassUntil,
        })
      );
    }

    if (unlockedEpisodes.length > 0) {
      parts.push(
        t('adult:unlock.episodes', {
          defaultValue: 'Episoden: {{episodes}}',
          episodes: unlockedEpisodes.map((x) => x.toUpperCase()).join(', '),
        })
      );
    }

    if (parts.length === 0) {
      return t('adult:unlock.none', { defaultValue: 'Keine aktiven Freischaltungen.' });
    }

    return parts.join(' · ');
  }, [entitlements.bypassAll, entitlements.bypassUntil, unlockedEpisodes, t]);

  const statusClass =
    statusTone === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : statusTone === 'error'
      ? 'border-red-200 bg-red-50 text-red-800'
      : 'border-slate-200 bg-slate-50 text-slate-700';

  function handleApplyCode() {
    const result = applyUnlockCode(code);
    setStatusMessage(result.message);
    setStatusTone(result.ok ? 'success' : 'error');
    if (result.ok) setCode('');
    setRefreshTick((v) => v + 1);
  }

  if (!shouldBypassPaywall('s1e01') && !eduMode) {
    const stripeEnabled = !!import.meta.env.VITE_ENABLE_STRIPE;
    return (
      <>
      <Layout backPath={backTo} hideFooter>
        <div className="mx-auto max-w-xl px-4 py-10">
          <div className="rounded-2xl border-2 border-teal-200 bg-teal-50 p-6 sm:p-8">
            <div className="text-center text-5xl mb-4">🔒</div>
            <h1 className="text-xl font-bold text-slate-900 text-center">
              {t('adult:parent.titleUnlock', { defaultValue: 'Verwaltungsbereich' })}
            </h1>
            <p className="mt-3 text-sm text-slate-600 text-center leading-relaxed">
              {t('adult:purchase.gateBody', {
                defaultValue:
                  'Um den Verwaltungsbereich zu nutzen, muss Staffel 1 freigeschaltet sein. Bitte löse einen Gutschein ein oder kaufe die Staffel.',
              })}
            </p>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm font-semibold text-amber-800">
                {t('adult:purchase.guardianOnly', {
                  defaultValue: 'Nur für Sorgeberechtigte oder Erwachsene ab 18 Jahren',
                })}
              </p>
              <p className="text-xs text-amber-700 mt-1">
                {t('adult:purchase.guardianOnlyBody', {
                  defaultValue:
                    'Kauf und Einlösung sind ausschließlich Erziehungsberechtigten und volljährigen Personen vorbehalten.',
                })}
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <Link
                to="/redeem-voucher"
                className="flex items-center justify-between w-full rounded-2xl bg-teal-600 px-5 py-4 text-white font-semibold hover:bg-teal-700 transition-colors"
              >
                <span>
                  🎟️{' '}
                  {t('adult:purchase.redeemCta', { defaultValue: 'Gutschein einlösen' })}
                </span>
                <span>→</span>
              </Link>

              {stripeEnabled ? (
                <button
                  type="button"
                  onClick={() => navigate('/checkout/staffel-1')}
                  className="flex items-center justify-between w-full rounded-2xl border-2 border-teal-600 bg-white px-5 py-4 text-teal-700 font-semibold hover:bg-teal-50 transition-colors"
                >
                  <span>
                    {t('adult:purchase.buyCta', { defaultValue: 'Staffel 1 kaufen — einmalig 24 €' })}
                  </span>
                  <span>→</span>
                </button>
              ) : (
                <a
                  href="mailto:hello@amysurfwing.de?subject=Staffel%201%20kaufen"
                  className="flex items-center justify-between w-full rounded-2xl border-2 border-teal-600 bg-white px-5 py-4 text-teal-700 font-semibold hover:bg-teal-50 transition-colors"
                >
                  <span>
                    {t('adult:purchase.contactBuyCta', {
                      defaultValue: 'Jetzt per E-Mail anfragen →',
                    })}
                  </span>
                  <span>→</span>
                </a>
              )}
              <p className="text-xs text-slate-400 text-center leading-relaxed">
                {t('adult:purchase.feature1', { defaultValue: '✓ 5 Episoden · 49 Spieltage à ca. 5 Min.' })}
                {' · '}
                {t('adult:purchase.feature3', { defaultValue: '✓ Einmalkauf — kein Abo' })}
              </p>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowRestoreModal(true)}
                className="w-full text-center text-sm text-slate-500 hover:text-slate-700"
              >
                🔑 Bereits gekauft? Mit 24 Sicherheitswörtern einloggen →
              </button>
            </div>

            <div className="mt-4 text-center">
              <Link
                to={backTo}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                ← {t('adult:parent.cancel', { defaultValue: 'Zur Elternseite' })}
              </Link>
            </div>
          </div>
        </div>
      </Layout>
      {showRestoreModal && (
        <RestoreIdentityModal
          onDone={() => { setShowRestoreModal(false); setRefreshTick(v => v + 1); }}
          onCancel={() => setShowRestoreModal(false)}
        />
      )}
      </>
    );
  }

  if (!isParentUnlocked()) {
    const needsSetup = !hasParentPasscode();

    return (
      <Layout backPath={backTo} hideFooter>
        <div className="mx-auto max-w-xl px-4 py-10">
          <h1 className="text-xl font-bold">
            {fromRecovery
              ? 'Neuen Passcode festlegen'
              : needsSetup
              ? t('adult:parent.titleSetup', {
                  defaultValue: 'Verwaltungsbereich einrichten',
                })
              : t('adult:parent.titleUnlock', {
                  defaultValue: 'Verwaltungsbereich',
                })}
          </h1>

          <p className="mt-2 text-slate-600">
            {fromRecovery
              ? 'Passcode zurückgesetzt. Bitte neuen Passcode vergeben.'
              : needsSetup
              ? t('adult:parent.bodySetup', {
                  defaultValue:
                    'Lege einen Passcode fest. Damit können Erwachsene später Einstellungen öffnen.',
                })
              : t('adult:parent.bodyUnlock', {
                  defaultValue:
                    'Gib den Passcode ein, um den Verwaltungsbereich zu öffnen.',
                })}
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <label className="text-xs text-slate-500">
                {t('adult:parent.passLabel', { defaultValue: 'Verwaltungspasswort' })}
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={t('adult:parent.passPlaceholder', {
                  defaultValue: 'mind. 6 Zeichen',
                })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            {needsSetup ? (
              <div className="mt-4">
                <label className="text-xs text-slate-500">
                  {t('adult:parent.passLabel2', { defaultValue: 'Passcode wiederholen' })}
                </label>
                <input
                  type="password"
                  value={passcodeRepeat}
                  onChange={(e) => setPasscodeRepeat(e.target.value)}
                  placeholder={t('adult:parent.passPlaceholder2', {
                    defaultValue: 'nochmal eingeben',
                  })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>
            ) : null}

            {needsSetup && !fromRecovery && (
              <label className="mt-4 flex items-start gap-3 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={legalConfirmed}
                  onChange={e => setLegalConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
                />
                <span className="text-xs text-slate-600 leading-snug">
                  {t('adult:parent.legalConfirm', { defaultValue: 'Ich bin sorgeberechtigt und richte dieses Gerät für ein Kind ein.' })}
                </span>
              </label>
            )}

            {passcodeError ? (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {passcodeError}
              </div>
            ) : null}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={needsSetup ? handleSetupPasscode : handleUnlockWithPasscode}
                disabled={unlockBusy || (needsSetup && !legalConfirmed && !fromRecovery)}
                className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {needsSetup
                  ? t('adult:parent.setup', { defaultValue: 'Einrichten' })
                  : t('adult:parent.unlock', { defaultValue: 'Öffnen' })}
              </button>

              <Link
                to="/parents"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t('adult:parent.cancel', { defaultValue: 'Zur Elternseite' })}
              </Link>
            </div>

            {!needsSetup && !showRecoveryAdult && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRecoveryAdult(true)}
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  Passcode vergessen? Mit 24 Sicherheitswörtern zurücksetzen →
                </button>
              </div>
            )}

            {needsSetup && !fromRecovery && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRestoreModal(true)}
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  Schon eingerichtet? Mit 24 Sicherheitswörtern wiederherstellen →
                </button>
              </div>
            )}

            {!needsSetup && showRecoveryAdult && (
              <div className="mt-5 border-t border-slate-100 pt-4 space-y-3">
                <p className="text-sm font-semibold text-slate-900">Mit 24 Sicherheitswörtern zurücksetzen</p>
                <p className="text-sm text-slate-600">
                  Gib deine 24 Sicherheitswörter ein, die du beim Kauf notiert oder gespeichert hast.
                </p>
                <textarea
                  value={recoveryWordsAdult}
                  onChange={e => { setRecoveryWordsAdult(e.target.value); setRecoveryErrAdult(null); }}
                  rows={4}
                  placeholder="Alle 24 Wörter, durch Leerzeichen getrennt …"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none"
                />
                {recoveryErrAdult && <p className="text-sm text-red-600">{recoveryErrAdult}</p>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={doRecoveryVerifyAdult}
                    disabled={!recoveryWordsAdult.trim()}
                    className="flex-1 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    Überprüfen
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowRecoveryAdult(false); setRecoveryErrAdult(null); setRecoveryWordsAdult(''); }}
                    className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm hover:bg-slate-50"
                  >
                    Zurück
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        {showRestoreModal && (
          <RestoreIdentityModal
            onDone={() => setShowRestoreModal(false)}
            onCancel={() => setShowRestoreModal(false)}
          />
        )}
      </Layout>
    );
  }

  function doRecoveryVerifyAdult() {
    const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
    const identity = loadIdentity();
    if (!identity) {
      setRecoveryErrAdult('Keine gespeicherten Sicherheitswörter gefunden. Bitte wende dich an hello@amysurfwing.de');
      return;
    }
    if (normalize(recoveryWordsAdult) !== normalize(identity.mnemonic)) {
      setRecoveryErrAdult('Die Wörter stimmen nicht überein. Bitte prüfe die Schreibweise.');
      return;
    }
    resetParentPasscode();
    setFromRecovery(true);
    setShowRecoveryAdult(false);
    setRecoveryWordsAdult('');
    setRecoveryErrAdult(null);
  }

  async function handleSetupPasscode() {
    const p1 = passcode.trim();
    const p2 = passcodeRepeat.trim();

    if (p1.length < 6) {
      setPasscodeError(
        t('adult:parent.errorTooShort', { defaultValue: 'Bitte mindestens 6 Zeichen.' })
      );
      return;
    }

    if (p1 !== p2) {
      setPasscodeError(
        t('adult:parent.errorMismatch', { defaultValue: 'Die Passcodes stimmen nicht überein.' })
      );
      return;
    }

    setUnlockBusy(true);
    setPasscodeError('');

    try {
      const ok = await setParentPasscode(p1);
      if (!ok) {
        setPasscodeError(
          t('adult:parent.errorTooShort', { defaultValue: 'Bitte mindestens 6 Zeichen.' })
        );
        return;
      }

      setParentUnlockedForMinutes(10);
      setPasscode('');
      setPasscodeRepeat('');
    } finally {
      setUnlockBusy(false);
    }
  }

  async function handleUnlockWithPasscode() {
    const p = passcode.trim();

    if (!p) {
      setPasscodeError(
        t('adult:parent.errorWrong', { defaultValue: 'Passcode stimmt nicht.' })
      );
      return;
    }

    setUnlockBusy(true);
    setPasscodeError('');

    try {
      const ok = await verifyParentPasscode(p);
      if (!ok) {
        setPasscodeError(
          t('adult:parent.errorWrong', { defaultValue: 'Passcode stimmt nicht.' })
        );
        return;
      }

      setParentUnlockedForMinutes(10);
      setPasscode('');
      setPasscodeRepeat('');
    } finally {
      setUnlockBusy(false);
    }
  }

  async function handleVoucherRedeem() {
    const id = parseVoucherInput(voucherCode);
    if (!id) {
      setVoucherMsg({ text: 'Ungültiger Code – bitte prüfen.', tone: 'error' });
      return;
    }
    const profileId = wirkungProfileId || getActiveProfileId();
    if (!profileId) {
      setVoucherMsg({ text: 'Kein aktives Profil gefunden.', tone: 'error' });
      return;
    }
    setVoucherBusy(true);
    setVoucherMsg(null);
    try {
      const { deriveBackendProfileId } = await import('../identity/keys');
      const currentIdentity = loadIdentity();
      if (!currentIdentity) {
        setVoucherMsg({ text: 'Identität nicht verfügbar. Bitte neu laden.', tone: 'error' });
        return;
      }
      const backendProfileId = deriveBackendProfileId(currentIdentity.mnemonic);
      const body = JSON.stringify({ voucherId: id, profileId: backendProfileId });
      const res = await aymFetch('/api/v1/extension/aym-vision/voucher/redeem', { method: 'POST', body });
      if (res.status === 409) {
        await refreshOwnership();
        setVoucherCode('');
        setVoucherSuccess(true);
        return;
      }
      if (res.status === 404) {
        setVoucherMsg({ text: 'Code nicht gefunden. Bitte prüfen.', tone: 'error' });
        return;
      }
      if (!res.ok) {
        setVoucherMsg({ text: 'Fehler beim Einlösen. Bitte erneut versuchen.', tone: 'error' });
        return;
      }
      await refreshOwnership();
      setVoucherCode('');
      setRefreshTick((v) => v + 1);
      setVoucherSuccess(true);
    } catch {
      setVoucherMsg({ text: 'Verbindungsfehler. Bitte Internetverbindung prüfen.', tone: 'error' });
    } finally {
      setVoucherBusy(false);
    }
  }

  function handleDiaryPinReset() {
    resetDiaryPin();
    setDiaryPinExists(false);
    setDiaryPinResetDone(true);
  }

  function handleResetProfile() {
    resetChildData();
    setProfileResetDone(true);
    setTimeout(() => window.location.reload(), 1500);
  }

  function handleDeleteAll() {
    deleteAllData();
    setTimeout(() => window.location.reload(), 1500);
  }

  async function handleTakeoverFinish() {
    setSafetyConsent(takeoverBelastungsschutz);
    setLearningTraceVisible(takeoverLernstand);
    setConsent(takeoverAnalytics);
    setGuardianConfirmed(true);
    setSetupRole('guardian');

    if (takeoverNewPass.trim().length >= 6) {
      if (takeoverNewPass.trim() !== takeoverNewPassRepeat.trim()) {
        setTakeoverPassError(t('adult:takeover.step2ErrorMismatch', { defaultValue: 'Passwörter stimmen nicht überein.' }));
        return;
      }
      setTakeoverBusy(true);
      try {
        await setParentPasscode(takeoverNewPass.trim());
      } finally {
        setTakeoverBusy(false);
      }
    }

    setPendingTakeover(false);
    setTakeoverDone(true);
  }

  async function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportBusy(true);
    setImportStatus(null);
    const result = await importBackup(file);
    setImportStatus(result);
    setImportBusy(false);
    e.target.value = '';
    if (result.ok) {
      setTimeout(() => window.location.reload(), 1500);
    }
  }

  async function handleChangePasscode() {
    const current = changeCurrentPass.trim();
    const newP = changeNewPass.trim();
    const newRepeat = changeNewPassRepeat.trim();

    if (newP.length < 6) {
      setChangePassError(
        t('adult:parent.errorTooShort', { defaultValue: 'Bitte mindestens 6 Zeichen.' })
      );
      return;
    }
    if (newP !== newRepeat) {
      setChangePassError(
        t('adult:parent.errorMismatch', { defaultValue: 'Die Passcodes stimmen nicht überein.' })
      );
      return;
    }
    const verified = await verifyParentPasscode(current);
    if (!verified) {
      setChangePassError(
        t('adult:parent.errorWrong', { defaultValue: 'Passcode stimmt nicht.' })
      );
      return;
    }
    await setParentPasscode(newP);
    setChangeCurrentPass('');
    setChangeNewPass('');
    setChangeNewPassRepeat('');
    setChangePassError('');
    setChangePassSuccess(true);
    setTimeout(() => setChangePassSuccess(false), 3000);
  }

  if (showIdentityBackup) {
    return (
      <BackupPrompt
        onDone={() => setShowIdentityBackup(false)}
        onCancel={() => setShowIdentityBackup(false)}
      />
    );
  }

  if (voucherSuccess && showVoucherBackup) {
    return (
      <BackupPrompt
        onDone={() => { setVoucherSuccess(false); setShowVoucherBackup(false); navigate('/stories'); }}
        onCancel={() => { setVoucherSuccess(false); setShowVoucherBackup(false); navigate('/stories'); }}
      />
    );
  }

  if (voucherSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-white flex flex-col items-center justify-start px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <div className="text-6xl text-center">🎉</div>
          <h2 className="text-2xl font-extrabold text-slate-900 text-center">Staffel-Code eingelöst!</h2>
          <p className="text-sm text-slate-500 text-center">Staffel 1 ist jetztbei  freigeschaltet.</p>
          <button
            type="button"
            onClick={() => {
              if (needsBackup) {
                setShowVoucherBackup(true);
              } else {
                setVoucherSuccess(false);
                navigate('/stories');
              }
            }}
            className="w-full py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm hover:bg-teal-700 transition-colors"
          >
            Weiter →
          </button>
        </div>
      </div>
    );
  }

  return (
    <Layout backPath={backTo} hideFooter>
      <div className="w-full mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-bold">{t('adult:adult.title')}</h1>
        <p className="mt-2 text-slate-600">{t('adult:adult.subtitle')}</p>

        {/* Takeover-Banner */}
        {isPendingTakeover() && !takeoverDone && (
          <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
            <span className="text-2xl shrink-0">⚠️</span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-amber-900 text-sm">
                {t('adult:takeover.bannerTitle', { defaultValue: 'Sorgeberechtigte haben den Verwaltungsbereich noch nicht übernommen.' })}
              </p>
              <p className="text-xs text-amber-700 mt-1">
                {t('adult:takeover.bannerBody', { defaultValue: 'Schutzfunktionen wie die Belastungsprüfung sind noch nicht aktiv.' })}
              </p>
              <button
                type="button"
                onClick={() => { setTakeoverOpen(true); setTakeoverStep(1); }}
                className="mt-2 text-xs font-bold text-amber-900 underline hover:text-amber-700"
              >
                {t('adult:takeover.bannerCta', { defaultValue: 'Jetzt übernehmen →' })}
              </button>
            </div>
          </div>
        )}

        {/* Takeover-Modal */}
        {takeoverOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-0 sm:px-4">
            <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 space-y-5">

                {!takeoverDone && takeoverStep === 1 && (
                  <>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {t('adult:takeover.step1Title', { defaultValue: 'Verwaltungsbereich übernehmen' })}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {t('adult:takeover.step1Preamble', { defaultValue: 'Verantwortlich für AMY SURFWING ist AYM Vision. Was mit den Daten passiert, ist in der Datenschutzerklärung erklärt. Jede der folgenden Einwilligungen ist freiwillig und jederzeit im Verwaltungsbereich widerrufbar.' })}
                    </p>

                    <p className="text-xs text-slate-500">
                      <Link
                        to="/datenschutzhinweise"
                        className="underline text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
                        onClick={() => setTakeoverOpen(false)}
                      >
                        Datenschutzhinweise für Sorgeberechtigte →
                      </Link>
                    </p>

                    <label className="flex items-start gap-3 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <input
                        type="checkbox"
                        checked={takeoverGuardianCheck}
                        onChange={e => setTakeoverGuardianCheck(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
                      />
                      <span className="text-xs text-slate-700 leading-snug">
                        {t('adult:takeover.step1GuardianLabel', { defaultValue: 'Ich bin sorgeberechtigt für das Kind, das AMY nutzen wird.' })}
                      </span>
                    </label>

                    <div className="space-y-3">
                      <TakeoverToggle
                        label={t('purchaseOnboarding.bonusOptions.belastungsschutz.title', { ns: 'adult', defaultValue: 'Belastungsschutz' })}
                        sub={t('purchaseOnboarding.bonusOptions.belastungsschutz.subtitleGuardian', { ns: 'adult', defaultValue: '' })}
                        value={takeoverBelastungsschutz}
                        onChange={setTakeoverBelastungsschutz}
                      />
                      <TakeoverToggle
                        label={t('purchaseOnboarding.bonusOptions.lernstand.title', { ns: 'adult', defaultValue: 'Entwicklungsbereiche' })}
                        sub={t('purchaseOnboarding.bonusOptions.lernstand.subtitle', { ns: 'adult', defaultValue: '' })}
                        value={takeoverLernstand}
                        onChange={setTakeoverLernstand}
                      />
                      <TakeoverToggle
                        label={t('purchaseOnboarding.bonusOptions.analytics.title', { ns: 'adult', defaultValue: 'Qualitätssicherung' })}
                        sub={t('purchaseOnboarding.bonusOptions.analytics.subtitle', { ns: 'adult', defaultValue: '' })}
                        value={takeoverAnalytics}
                        onChange={setTakeoverAnalytics}
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setTakeoverStep(2)}
                        disabled={!takeoverGuardianCheck}
                        className="flex-1 py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 disabled:opacity-50 active:scale-[0.97] transition-all"
                      >
                        {t('adult:takeover.step1Cta', { defaultValue: 'Weiter →' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTakeoverOpen(false)}
                        className="px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-500 hover:bg-slate-50"
                      >
                        ✕
                      </button>
                    </div>
                  </>
                )}

                {!takeoverDone && takeoverStep === 2 && (
                  <>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {t('adult:takeover.step2Title', { defaultValue: 'Neues Passwort (optional)' })}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {t('adult:takeover.step2Body', { defaultValue: 'Lege ein eigenes Passwort für den Verwaltungsbereich fest. Das bestehende Passwort wird ersetzt. Die 24 Sicherheitswörter bleiben unverändert — sie sind unabhängig vom Passwort.' })}
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">
                          {t('adult:takeover.step2PassLabel', { defaultValue: 'Neues Passwort (mind. 6 Zeichen)' })}
                        </label>
                        <input
                          type="password"
                          value={takeoverNewPass}
                          onChange={e => { setTakeoverNewPass(e.target.value); setTakeoverPassError(''); }}
                          placeholder={t('adult:takeover.step2PassPlaceholder', { defaultValue: 'mind. 6 Zeichen' })}
                          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-300"
                        />
                      </div>
                      {takeoverNewPass.length > 0 && (
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">
                            {t('adult:takeover.step2PassLabel2', { defaultValue: 'Passwort wiederholen' })}
                          </label>
                          <input
                            type="password"
                            value={takeoverNewPassRepeat}
                            onChange={e => { setTakeoverNewPassRepeat(e.target.value); setTakeoverPassError(''); }}
                            placeholder={t('adult:takeover.step2PassPlaceholder2', { defaultValue: 'nochmal eingeben' })}
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-300"
                          />
                        </div>
                      )}
                      {takeoverPassError && <p className="text-sm text-red-600">{takeoverPassError}</p>}
                    </div>

                    <div className="flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={handleTakeoverFinish}
                        disabled={takeoverBusy || (takeoverNewPass.length > 0 && takeoverNewPass.length < 6)}
                        className="w-full py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 disabled:opacity-50 active:scale-[0.97] transition-all"
                      >
                        {takeoverBusy ? '…' : t('adult:takeover.step2Cta', { defaultValue: 'Passwort setzen & fertig →' })}
                      </button>
                      <button
                        type="button"
                        onClick={handleTakeoverFinish}
                        disabled={takeoverBusy}
                        className="w-full py-2 text-sm text-slate-400 hover:text-slate-600"
                      >
                        {t('adult:takeover.step2Skip', { defaultValue: 'Bestehendes Passwort behalten' })}
                      </button>
                    </div>
                  </>
                )}

                {takeoverDone && (
                  <>
                    <div className="text-center space-y-3 py-4">
                      <div className="text-5xl">✅</div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {t('adult:takeover.successTitle', { defaultValue: 'Verwaltungsbereich übertragen ✓' })}
                      </h2>
                      <p className="text-sm text-slate-600">
                        {t('adult:takeover.successBody', { defaultValue: 'Deine Einwilligungen sind gespeichert. Du kannst sie jederzeit im Verwaltungsbereich ändern.' })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setTakeoverOpen(false); setSafetyRefreshTick(v => v + 1); }}
                      className="w-full py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 active:scale-[0.97] transition-all"
                    >
                      {t('adult:takeover.successCta', { defaultValue: 'Fertig' })}
                    </button>
                  </>
                )}

              </div>
            </div>
          </div>
        )}

        <div className="mt-8 space-y-4">
          <AccordionSection
            title={t('adult:accordions.overview.title', { defaultValue: 'Überblick' })}
            subtitle={t('adult:accordions.overview.subtitle', { defaultValue: 'Fortschritt und bisher sichtbare Entwicklung' })}
            badge={t('adult:accordions.overview.badge', { defaultValue: '2 Bereiche' })}
            open={openSections.overview}
            onToggle={() => toggleSection('overview')}
          >
            <div className="space-y-6">
              {wirkungProfiles.length > 1 && (
                <div className="flex flex-wrap gap-2 pb-1">
                  <span className="self-center text-xs font-semibold text-slate-500 mr-1">Kind:</span>
                  {wirkungProfiles.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setWirkungProfileId(p.id)}
                      className={`rounded-xl px-3 py-1.5 text-sm font-semibold transition-colors border ${
                        wirkungProfileId === p.id
                          ? 'bg-violet-600 text-white border-violet-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {p.displayName || 'Kind'}
                    </button>
                  ))}
                </div>
              )}

              {/* Staffel-Zugang — pro Profil */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
                <div>
                  <div className="text-sm font-semibold text-slate-900">Staffel 1</div>
                  <div className="text-xs text-slate-400">5 Episoden · 49 Amics · pro Spieltag eine Freischaltung</div>
                </div>
                {isSeasonOwnedLocally(wirkungProfileId, 's1') ? (
                  <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                    ✓ Freigeschaltet
                  </span>
                ) : (
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-400">
                    Nicht aktiviert
                  </span>
                )}
              </div>

              {/* Identitäts-Status — zeigt Daten des gewählten Profils */}
              {(() => {
                const hasPurchase = isSeasonOwnedLocally(wirkungProfileId, 's1');
                const wirkungIdentityRaw = (() => {
                  try { return JSON.parse(localStorage.getItem(`aym_p_${wirkungProfileId}__aym_identity`) ?? ''); } catch { return null; }
                })();
                const wirkungNeedsBackup = !wirkungIdentityRaw?.backupConfirmedAt;
                const isActiveProfile = wirkungProfileId === getActiveProfileId();
                return (
                  <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">Identität & Sicherung</div>
                      <div className="text-xs text-slate-400">
                        {!wirkungNeedsBackup
                          ? 'Kauf kann auf neuem Gerät wiederhergestellt werden'
                          : hasPurchase
                          ? 'Kauf noch nicht gesichert'
                          : 'Kann in Schutz & Sicherung nachgeholt werden'}
                      </div>
                    </div>
                    {!wirkungIdentityRaw ? (
                      <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                        Fehlt
                      </span>
                    ) : !wirkungNeedsBackup ? (
                      <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                        ✓ Gesichert
                      </span>
                    ) : hasPurchase && isActiveProfile ? (
                      <button
                        type="button"
                        onClick={() => setShowIdentityBackup(true)}
                        className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 hover:bg-amber-100 transition-colors"
                      >
                        ⚠ Jetzt sichern
                      </button>
                    ) : (
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-400">
                        Noch nicht gesichert
                      </span>
                    )}
                  </div>
                );
              })()}

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:mediaSkills.title', { defaultValue: 'Lern- und Erfahrungsmomente zur Medienkompetenz' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:mediaSkills.subtitle', {
                    defaultValue:
                      'Hier siehst du, welche Themen in bereits abgeschlossenen Kapiteln bisher vorkamen und wie weit dein Kind darin schon gekommen ist.',
                  })}
                </p>

                <div className="mt-5 space-y-3">
                  {THEME_ORDER.map((themeId) => {
                    const meta = THEME_META[themeId];
                    const pts = themePoints[themeId] ?? 0;
                    const maxPts = getThemeStickerThreshold(themeId, 3);
                    const pct = Math.min(100, Math.round((pts / maxPts) * 100));
                    const level =
                      pts >= getThemeStickerThreshold(themeId, 3)
                        ? 3
                        : pts >= getThemeStickerThreshold(themeId, 2)
                        ? 2
                        : pts >= getThemeStickerThreshold(themeId, 1)
                        ? 1
                        : 0;

                    return (
                      <div key={themeId}>
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span aria-hidden>{meta.emoji}</span>
                            <span className="truncate text-xs font-semibold text-slate-800">
                              {t(meta.parentLabelKey, { ns: 'themes', defaultValue: themeId })}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="text-xs text-slate-500">{t('adult:themes.pts', { defaultValue: '{{count}} Pkt', count: pts })}</span>
                            {level > 0 && (
                              <span className="rounded-full border border-[var(--color-teal-200)] bg-[var(--color-teal-50)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--color-teal-700)]">
                                {t('adult:themes.level', { defaultValue: 'Stufe {{level}}', level })}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-1.5 rounded-full bg-[var(--color-teal-500)] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
                  *Die Themenfelder basieren auf den Medienkompetenzen der Kompetenzrahmen DigComp (EU), MIL (UNESCO) und dem Medienkompetenzrahmen NRW und wurden für unser Modell sprachlich angepasst.
                </p>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:learningTrace.title', { defaultValue: 'Wirkung' })}
                </h3>

                <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t('adult:learningTrace.whatIsThis', {
                      defaultValue: 'Was bisher sichtbar wird',
                    })}
                  </div>
                  <p className="text-sm text-slate-600">
                    {t('adult:learningTrace.explanation', {
                      defaultValue:
                        'Diese App zeigt im Hintergrund, welche Tendenzen sich aus den Antworten deines Kindes in der Story ergeben. Es gibt kein Richtig oder Falsch. Alle Daten bleiben ausschließlich lokal auf diesem Gerät gespeichert und werden nicht weitergegeben oder übertragen.',
                    })}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="mb-3 text-sm font-semibold text-slate-900">
                    {t('adult:learningTrace.sectionTitle', {
                      defaultValue: 'Was bisher sichtbar wird',
                    })}
                  </div>

                  {dimensionScores.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      {t('adult:learningTrace.emptyState', {
                        defaultValue:
                          'Sobald dein Kind die ersten Story-Abschnitte erlebt hat, erscheinen hier erste Eindrücke.',
                      })}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {dimensionScores.map((ds) => {
                        const meta = DIMENSION_META[ds.dimension];
                        const label = t(meta.labelKey, { defaultValue: meta.id });
                        const levelText = t(`adult:learningTrace.levels.${ds.level}`, {
                          defaultValue: ds.level,
                        });

                        return (
                          <div key={ds.dimension} className="flex items-center gap-3">
                            <span className="text-xl leading-none" aria-hidden="true">
                              {DIMENSION_ICONS[ds.dimension]}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold leading-tight text-slate-800">
                                {label}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-500">{levelText}</div>
                            </div>
                          </div>
                        );
                      })}

                      <p className="pt-1 text-xs text-slate-400">
                        {t('adult:learningTrace.itemCount', {
                          defaultValue: 'Basiert auf {{count}} Entscheidungen in der Story.',
                          count: itemCount,
                        })}{' '}
                        {t('adult:learningTrace.disclaimer', {
                          defaultValue: 'Diese Einschätzung ist keine psychologische Diagnose.',
                        })}
                      </p>
                    </div>
                  )}
                </div>

                {/* Level-Erklärung */}
                <details className="mt-4 group">
                  <summary className="cursor-pointer list-none text-xs font-semibold text-[var(--color-teal-700)] hover:underline">
                    <span className="group-open:hidden">▸ </span>
                    <span className="hidden group-open:inline">▾ </span>
                    {t('adult:learningTrace.levelExplanation.toggle', { defaultValue: 'Was bedeuten diese Einstufungen?' })}
                  </summary>
                  <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm">
                    <p className="text-slate-600 leading-relaxed">
                      {t('adult:learningTrace.levelExplanation.intro', {
                        defaultValue: 'Die Einstufungen zeigen, wie häufig Ihr Kind in der Story Verhaltensweisen gezeigt hat, die einem Entwicklungsbereich zugeordnet werden können – keine Bewertung, sondern eine Beobachtung.',
                      })}
                    </p>
                    <div className="mt-3 space-y-2.5">
                      {(['growing', 'visible', 'frequent'] as const).map((lvl) => (
                        <div key={lvl} className="flex gap-2.5">
                          <span className="mt-0.5 shrink-0 text-base">
                            {lvl === 'growing' ? '🌱' : lvl === 'visible' ? '📈' : '⭐'}
                          </span>
                          <div>
                            <span className="font-semibold text-slate-800">
                              {t(`adult:learningTrace.levelExplanation.items.${lvl}.label`, { defaultValue: lvl })}
                              {' — '}
                            </span>
                            <span className="text-slate-600">
                              {t(`adult:learningTrace.levelExplanation.items.${lvl}.description`, { defaultValue: '' })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
                      {t('adult:learningTrace.levelExplanation.disclaimer', {
                        defaultValue: 'Alle Einstufungen basieren ausschließlich auf dem Verhalten in der Story und sind keine psychologische oder diagnostische Aussage.',
                      })}
                    </p>
                  </div>
                </details>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {deleteConfirmed ? (
                    <p className="text-sm text-emerald-700">
                      {t('adult:learningTrace.deleteConfirm', {
                        defaultValue: 'Alle gespeicherten Entwicklungsbereiche wurden gelöscht.',
                      })}
                    </p>
                  ) : (
                    <div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        ⚠️ {t('adult:learningTrace.deleteWarning', {
                          defaultValue: 'Das Löschen entfernt alle bisher erfassten Entwicklungsbeobachtungen unwiderruflich. Der Lernfortschritt in der Story (gespielte Kapitel, Entscheidungen) bleibt erhalten – nur die Auswertung der Entwicklungsbereiche wird zurückgesetzt.',
                        })}
                      </p>
                      <button
                        type="button"
                        onClick={handleDeleteLearningTrace}
                        className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                      >
                        {t('adult:learningTrace.deleteButton', {
                          defaultValue: 'Entwicklungsbereiche löschen',
                        })}
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </AccordionSection>

          {/* ── Staffel freischalten ──────────────────────────────────────────── */}
          <AccordionSection
            title={t('adult:accordions.purchase.title', { defaultValue: 'Staffel 1 freischalten' })}
            subtitle={t('adult:accordions.purchase.subtitle', { defaultValue: 'Kauf & Kontakt' })}
            badge={isSeasonOwnedLocally(wirkungProfileId, 's1')
              ? t('adult:accordions.purchase.badgeOwned', { defaultValue: 'Freigeschaltet ✓' })
              : t('adult:accordions.purchase.badgeFree', { defaultValue: 'Verfügbar' })}
            open={openSections.purchase}
            onToggle={() => toggleSection('purchase')}
          >
            <div className="space-y-4">

              {/* Angebot-Karte */}
              <section className="rounded-2xl border border-teal-200 bg-teal-50 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-teal-900">
                      {t('adult:purchase.seasonTitle', { defaultValue: 'Staffel 1 — Zwischen Klassenchat, Fake News & KI' })}
                    </h3>
                    <p className="mt-1 text-sm text-teal-700">
                      {t('adult:purchase.seasonDesc', { defaultValue: '5 Episoden · Amics, Bonus-Welt, Lernfortschritt' })}
                    </p>
                  </div>
                </div>

                <ul className="mt-3 space-y-1 text-sm text-teal-800">
                  <li>✓ {t('adult:purchase.feature1', { defaultValue: '5 Episoden · 49 Spieltage à ca. 5 Min.' })}</li>
                  <li>✓ {t('adult:purchase.feature2', { defaultValue: 'Bonus-Welt: Tagebücher, Schülerzeitung, Lexikon' })}</li>
                  <li>✓ {t('adult:purchase.feature3', { defaultValue: 'einmaliger Kauf' })}</li>
                  <li>✓ {t('adult:purchase.feature4', { defaultValue: 'Sicher lokal auf dem Gerät, kein Konto nötig' })}</li>
                </ul>

                <details className="mt-3 text-sm text-teal-800">
                  <summary className="cursor-pointer font-semibold text-teal-700 hover:text-teal-900">Was sind Amics und Spieltage?</summary>
                  <p className="mt-2 leading-relaxed text-teal-800">
                    Staffel 1 enthält 5 Episoden mit insgesamt 49 Amics — das sind die einzelnen Kapitel der Geschichte.
                    Nach dem Abschluss eines Amics schaltet sich das nächste am folgenden Tag frei.
                    Tage können ausgelassen werden — das nächste Amic wartet einfach.
                    Nach 49 Spieltagen sind alle neuen Inhalte der Staffel durchgespielt.
                    Bereits abgeschlossene Amics können jederzeit wieder eingesehen werden.
                  </p>
                </details>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-teal-900">
                    {t('adult:purchase.price', { defaultValue: '24 €' })}
                  </span>
                  <span className="text-sm text-teal-700">
                    {t('adult:purchase.priceNote', { defaultValue: 'einmalig · pro Kind' })}
                  </span>
                </div>

                {(() => {
                  const pid = getActiveProfileId();
                  const owned = pid ? isSeasonOwnedLocally(pid, 's1') : false;
                  if (owned) {
                    return (
                      <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
                        {t('adult:purchase.alreadyOwned', { defaultValue: 'Bereits freigeschaltet ✓' })}
                      </div>
                    );
                  }
                  if (!import.meta.env.VITE_ENABLE_STRIPE) {
                    return (
                      <div className="mt-4 space-y-2">
                        <a
                          href="mailto:hello@amysurfwing.de?subject=Staffel%201%20kaufen"
                          className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
                        >
                          {t('adult:purchase.contactBuyCta', { defaultValue: 'Jetzt per E-Mail anfragen →' })}
                        </a>
                        <p className="text-xs text-slate-500">
                          {t('adult:purchase.contactBuyNote', { defaultValue: 'Automatischer Kaufweg wird in Kürze freigeschaltet.' })}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <button
                      type="button"
                      onClick={() => navigate('/checkout/staffel-1')}
                      className="mt-4 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
                    >
                      {t('adult:purchase.cta', { defaultValue: 'Jetzt kaufen →' })}
                    </button>
                  );
                })()}
              </section>

              {/* Gutschein einlösen */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="text-base font-semibold text-slate-900">
                  {t('adult:purchase.voucherTitle', { defaultValue: 'Staffel-Code vorhanden?' })}
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherCode}
                    onChange={e => { setVoucherCode(e.target.value); setVoucherMsg(null); }}
                    placeholder="Staffel-Code eingeben"
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-300"
                    autoCapitalize="characters"
                    onKeyDown={e => { if (e.key === 'Enter') handleVoucherRedeem(); }}
                  />
                  <button
                    type="button"
                    onClick={handleVoucherRedeem}
                    disabled={!voucherCode.trim() || voucherBusy}
                    className="shrink-0 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-40 transition-colors"
                  >
                    {voucherBusy ? '…' : 'Einlösen'}
                  </button>
                </div>
                {voucherMsg && (
                  <p className={`text-sm font-medium ${voucherMsg.tone === 'success' ? 'text-teal-700' : 'text-red-600'}`}>
                    {voucherMsg.text}
                  </p>
                )}
              </section>

              {/* Elternrabatt & Kontakt */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-semibold text-slate-900">
                  {t('adult:purchase.discountTitle', { defaultValue: 'Elternrabatt & Sammelbestellungen' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:purchase.discountBody', { defaultValue: 'Schulklassen, Vereine oder Gruppen? Wir freuen uns über eure Anfrage.' })}
                </p>
                <a
                  href="mailto:hello@amysurfwing.de?subject=Elternrabatt%20%2F%20Sammelbestellung"
                  className="mt-3 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {t('adult:purchase.contactCta', { defaultValue: 'hello@amysurfwing.de →' })}
                </a>
              </section>

            </div>
          </AccordionSection>

          <AccordionSection
            title={t('adult:accordions.manage.title', { defaultValue: 'App verwalten' })}
            subtitle={t('adult:accordions.manage.subtitle', { defaultValue: 'Einstellungen und Freigaben' })}
            badge={canOpenTestSettings()
              ? t('adult:accordions.manage.badge3', { defaultValue: '3 Bereiche' })
              : t('adult:accordions.manage.badge2', { defaultValue: '2 Bereiche' })}
            open={openSections.manage}
            onToggle={() => toggleSection('manage')}
          >
            <div className="space-y-6">
              <section
                id="ai-modes"
                className="rounded-2xl border border-slate-200 bg-white p-5 scroll-mt-24"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {t('adult:ai.title', { defaultValue: 'Reflexionsfunktionen' })}
                    </h3>
                    <div className="mt-1 text-sm text-slate-600">{t('adult:ai.owlMode.help')}</div>
                    <div className="mt-1 text-xs text-slate-400">{t('adult:ai.owlMode.scope', { defaultValue: 'Gilt nur für Reflexionsfragen — nicht für freie Eingaben oder den Chat.' })}</div>
                  </div>

                  <span className="inline-flex shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                    {modeLabel}
                  </span>
                </div>

                <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-sm font-semibold text-slate-900">
                    {t('adult:sections.ai.modeTitle')}
                  </div>

                  <div className="mt-3 space-y-3 text-sm text-slate-700">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {t('adult:sections.ai.modes.on.title')}
                      </div>
                      <p className="mt-1">{t('adult:sections.ai.modes.on.text')}</p>
                    </div>

                    <div>
                      <div className="font-semibold text-slate-900">
                        {t('adult:sections.ai.modes.auto.title')}
                      </div>
                      <p className="mt-1">{t('adult:sections.ai.modes.auto.text')}</p>
                    </div>

                    <div>
                      <div className="font-semibold text-slate-900">
                        {t('adult:sections.ai.modes.off.title')}
                      </div>
                      <p className="mt-1">{t('adult:sections.ai.modes.off.text')}</p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-600">{t('adult:sections.ai.changeHint')}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {t('adult:sections.ai.performanceHint')}
                  </p>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">{t('adult:sections.ai.safeAi.title', { defaultValue: 'Safe AI' })}: </span>
                    {t('adult:sections.ai.safeAi.text', { defaultValue: 'Die KI arbeitet innerhalb klarer pädagogischer Leitplanken.' })}
                  </div>

                  <div className="mt-3">
                    <Link
                      to="/parents#ki-einsatz"
                      className="text-sm font-semibold text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
                    >
                      {t('adult:ai.moreInfo', { defaultValue: 'Mehr Infos für Eltern →' })}
                    </Link>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="text-xs text-slate-500">{t('adult:ai.owlMode.label')}</label>
                  <select
                    value={owlMode}
                    onChange={(e) => setOwlMode(e.target.value as OwlMode)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="off">{t('adult:ai.owlMode.off')}</option>
                    <option value="auto">{t('adult:ai.owlMode.auto')}</option>
                    <option value="on">{t('adult:ai.owlMode.on')}</option>
                  </select>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:reminders.title', { defaultValue: 'Erinnerungen' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:reminders.description', {
                    defaultValue: 'Wenn ein neuer Amic verfügbar ist, kann die App dein Kind erinnern. Du entscheidest hier, ob das gewünscht ist.',
                  })}
                </p>

                {getReminderCapability() === 'none' ? (
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-500">
                    Erinnerungen werden auf diesem Gerät nicht unterstützt.
                  </div>
                ) : (
                  <>
                    <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900">
                          {remindersEnabled
                            ? t('adult:reminders.statusOn', { defaultValue: 'Erinnerungen aktiv' })
                            : t('adult:reminders.statusOff', { defaultValue: 'Erinnerungen deaktiviert' })}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {notifPermission === 'denied'
                            ? t('adult:reminders.denied', { defaultValue: 'Benachrichtigungen wurden im Browser blockiert. Bitte in den Browser-Einstellungen erlauben.' })
                            : getReminderHint(remindersEnabled)}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={notifPermission === 'denied'}
                        onClick={handleToggleReminders}
                        className={[
                          'shrink-0 relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none disabled:opacity-40',
                          remindersEnabled ? 'bg-[var(--color-teal-600)]' : 'bg-slate-300',
                        ].join(' ')}
                        aria-pressed={remindersEnabled}
                        aria-label={t('adult:reminders.toggle', { defaultValue: 'Erinnerungen umschalten' })}
                      >
                        <span
                          className={[
                            'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
                            remindersEnabled ? 'translate-x-6' : 'translate-x-1',
                          ].join(' ')}
                        />
                      </button>
                    </div>

                    {notifPermission === 'denied' && (
                      <p className="mt-3 text-xs text-amber-700">
                        {t('adult:reminders.deniedHint', { defaultValue: 'Um Erinnerungen zu aktivieren, Benachrichtigungen für diese Seite in den Browser-Einstellungen erlauben und dann neu laden.' })}
                      </p>
                    )}
                  </>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:unlock.title', { defaultValue: 'Freischaltcode' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:unlock.description', {
                    defaultValue:
                      'Wenn du einen Freischaltcode erhalten hast, kannst du ihn hier eingeben.',
                  })}
                </p>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={t('adult:unlock.inputPlaceholder', {
                      defaultValue: 'Code eingeben',
                    })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCode}
                    className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    {t('adult:unlock.apply', { defaultValue: 'Code anwenden' })}
                  </button>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t('adult:unlock.statusTitle', { defaultValue: 'Aktive Freischaltungen' })}
                  </div>
                  <div className="mt-2 text-sm text-slate-700">{activeUnlockSummary}</div>
                </div>

                {statusMessage ? (
                  <div className={`mt-4 rounded-xl border p-3 text-sm ${statusClass}`}>
                    {statusMessage}
                  </div>
                ) : null}
              </section>

              {eduMode && (
                <section className="rounded-2xl border border-[var(--color-teal-200)] bg-[var(--color-teal-50)] p-5 space-y-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-[var(--color-teal-900)]">
                        {t('adult:schoolWizard.settings.title')}
                      </h3>
                      <span className="rounded-full bg-[var(--color-teal-600)] text-white text-[11px] font-semibold px-2 py-0.5">Aktiv</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--color-teal-700)]">
                      {t('adult:schoolWizard.settings.subtitle')}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      {t('adult:schoolWizard.settings.unlockPerWeek')}
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[1, 2, 3, 5, 7, 10].map(n => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setUnlockPerWeek(n)}
                          className={[
                            'rounded-xl px-3 py-1.5 text-sm font-semibold border transition-colors',
                            unlockPerWeek === n
                              ? 'bg-[var(--color-teal-600)] text-white border-[var(--color-teal-600)]'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300',
                          ].join(' ')}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={dailyLockEnabled}
                      onClick={() => setDailyLockEnabled(v => !v)}
                      className={[
                        'relative shrink-0 mt-0.5 h-6 w-11 rounded-full border-2 transition-colors',
                        dailyLockEnabled
                          ? 'bg-[var(--color-teal-600)] border-[var(--color-teal-600)]'
                          : 'bg-slate-200 border-slate-300',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'block h-4 w-4 rounded-full bg-white shadow transition-transform',
                          dailyLockEnabled ? 'translate-x-5' : 'translate-x-0.5',
                        ].join(' ')}
                      />
                    </button>
                    <div>
                      <div className="text-sm font-semibold text-slate-800">
                        {t('adult:schoolWizard.settings.dailyLock')}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t('adult:schoolWizard.settings.dailyLockHint')}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {eduMode && <BackupSheetsPanel />}

              <section className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">
                <h3 className="text-base font-semibold text-slate-800">
                  Staffel-Codes
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Codes erstellen und verwalten (nur auf dem Master-Gerät möglich).
                </p>
                <div className="mt-3">
                  <Link
                    to="/voucher-admin"
                    className="text-sm font-semibold text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
                  >
                    Zur Code-Verwaltung →
                  </Link>
                </div>
              </section>

              {canOpenTestSettings() ? (
                <section className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">
                  <h3 className="text-base font-semibold text-slate-800">
                    {t('adult:testMode.title', { defaultValue: 'Testseite (optional)' })}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {t('adult:testMode.description', {
                      defaultValue:
                        'Dieser Bereich ist nur für interne Tests oder Entwicklung gedacht.',
                    })}
                  </p>
                  <div className="mt-3">
                    <Link
                      to="/test-settings"
                      className="text-sm font-semibold text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
                    >
                      {t('adult:testMode.openPage', { defaultValue: 'Zur Testseite →' })}
                    </Link>
                  </div>
                </section>
              ) : null}
            </div>
          </AccordionSection>

          {/* ── Sicherheit & Einwilligungen ──────────────────────────────────── */}
          <AccordionSection
            title={t('adult:safety.accordionTitle', { defaultValue: 'Sicherheit & Einwilligungen' })}
            subtitle={t('adult:safety.accordionSubtitle', { defaultValue: 'Belastungsprüfung aktivieren oder widerrufen' })}
            badge={isSafetyCheckActive()
              ? t('adult:safety.badgeActive', { defaultValue: 'Aktiv ✓' })
              : t('adult:safety.badgeMissing', { defaultValue: 'Einwilligung fehlt' })}
            open={openSections.safety}
            onToggle={() => toggleSection('safety')}
          >
            <div className="space-y-4">
              {(!guardianConfirmed || !safetyConsentGiven) ? (
                /* ── Zustand A: Einwilligung fehlt ── */
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-900">
                      {t('adult:safety.inactiveTitle', { defaultValue: 'Belastungsprüfung noch nicht aktiv' })}
                    </p>
                    <p className="mt-1 text-sm text-amber-800 leading-relaxed">
                      {t('adult:safety.inactiveBody', { defaultValue: 'Die App kann Eingaben deines Kindes auf dem Gerät auf Hinweise auf Belastungen prüfen und bei Bedarf Hilfsangebote anzeigen. Dazu ist deine Einwilligung notwendig.' })}
                    </p>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <input
                      type="checkbox"
                      checked={safetyGuardianCheck}
                      onChange={e => setSafetyGuardianCheck(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-teal-600"
                    />
                    <span className="text-sm text-slate-700 leading-snug">
                      {t('adult:safety.guardianLabel', { defaultValue: 'Ich bin für das Kind, das AMY nutzen wird, sorgeberechtigt.' })}
                    </span>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <input
                      type="checkbox"
                      checked={safetyConsentCheck}
                      onChange={e => setSafetyConsentCheck(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-teal-600"
                    />
                    <span className="text-sm text-slate-700 leading-snug">
                      {t('adult:safety.consentLabel', { defaultValue: 'Ich willige ein, dass die Anwendung die Antworten meines Kindes auf Amys Fragen auf dem Gerät auf Hinweise auf Selbstverletzung, Suizidgedanken, Essstörungen, Gewalt gegen mein Kind durch Erwachsene aus seinem Umfeld, Gewaltdrohungen oder sexuelle Inhalte prüft, um ihm Hilfsangebote zu zeigen. Dabei kann die Geschichte kurz anhalten oder eine Eingabe nicht übernommen werden. Die Prüfung findet nur auf dem Gerät statt. Ohne Einwilligung lässt sich die Geschichte weiterspielen. Ich kann die Einwilligung im Verwaltungsbereich jederzeit widerrufen.' })}
                    </span>
                  </label>

                  <button
                    type="button"
                    disabled={!safetyGuardianCheck || !safetyConsentCheck}
                    onClick={() => {
                      setGuardianConfirmed(true);
                      setSafetyConsent(true);
                      setSafetyToggleActive(true);
                      setSafetyGuardianCheck(false);
                      setSafetyConsentCheck(false);
                      setSafetyRefreshTick(v => v + 1);
                    }}
                    className="w-full py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm hover:bg-teal-700 disabled:opacity-40 transition-colors"
                  >
                    {t('adult:safety.saveButton', { defaultValue: 'Einwilligungen speichern' })}
                  </button>
                </div>
              ) : (
                /* ── Zustand B/C: Einwilligung vorhanden ── */
                <div className="space-y-4">
                  <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
                    <p className="text-sm font-semibold text-teal-900">
                      {safetyToggleActive
                        ? t('adult:safety.activeTitle', { defaultValue: 'Belastungsprüfung aktiv' })
                        : t('adult:safety.toggleLabel', { defaultValue: 'Belastungsprüfung' })}
                    </p>
                    {safetyConsentDate && (
                      <p className="mt-0.5 text-xs text-teal-700">
                        {t('adult:safety.activeDate', { defaultValue: 'Einwilligung erteilt am {{date}}', date: safetyConsentDate })}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <span className="text-sm font-semibold text-slate-900">
                      {t('adult:safety.toggleLabel', { defaultValue: 'Belastungsprüfung' })}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={safetyToggleActive}
                      onClick={() => {
                        const next = !safetyToggleActive;
                        setSafetyConsent(next);
                        setSafetyToggleActive(next);
                      }}
                      className={[
                        'relative shrink-0 h-7 w-12 rounded-full border-2 transition-colors',
                        safetyToggleActive
                          ? 'bg-teal-600 border-teal-600'
                          : 'bg-slate-200 border-slate-300',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'block h-4 w-4 rounded-full bg-white shadow transition-transform',
                          safetyToggleActive ? 'translate-x-5' : 'translate-x-0.5',
                        ].join(' ')}
                      />
                    </button>
                  </div>

                  {!safetyToggleActive && (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2">
                      {t('adult:safety.disabledHint', { defaultValue: 'Die App zeigt bei belastenden Eingaben keine Hilfsangebote an.' })}
                    </p>
                  )}

                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {t('adult:safety.revokeTitle', { defaultValue: 'Einwilligung widerrufen' })}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {t('adult:safety.revokeBody', { defaultValue: 'Wenn du die Einwilligung widerrufst, wird die Belastungsprüfung sofort deaktiviert. Du kannst sie jederzeit neu erteilen.' })}
                    </p>

                    {!revokeConfirmOpen ? (
                      <button
                        type="button"
                        onClick={() => setRevokeConfirmOpen(true)}
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"
                      >
                        {t('adult:safety.revokeButton', { defaultValue: 'Einwilligung widerrufen' })}
                      </button>
                    ) : (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-3">
                        <p className="text-sm font-semibold text-red-900">
                          {t('adult:safety.revokeConfirmTitle', { defaultValue: 'Wirklich widerrufen?' })}
                        </p>
                        <p className="text-sm text-red-700">
                          {t('adult:safety.revokeConfirmBody', { defaultValue: 'Die Belastungsprüfung wird sofort deaktiviert. Du kannst sie jederzeit neu erteilen.' })}
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              revokeAllConsents();
                              setSafetyToggleActive(false);
                              setRevokeConfirmOpen(false);
                              setSafetyRefreshTick(v => v + 1);
                            }}
                            className="rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 transition-colors"
                          >
                            {t('adult:safety.revokeConfirmButton', { defaultValue: 'Ja, widerrufen' })}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRevokeConfirmOpen(false)}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            {t('adult:safety.revokeCancel', { defaultValue: 'Abbrechen' })}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  {t('adult:safety.langFilterTitle', { defaultValue: 'Sprach- und Wertefilter' })}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t('adult:safety.langFilterBody', { defaultValue: 'Unabhängig von der Belastungsprüfung prüft die App Eingaben in Echtzeit auf Schimpfwörter, Hass und ähnliche Inhalte sowie auf versehentlich eingegebene persönliche Angaben wie Telefonnummern. Bei einem Treffer reagiert die App direkt — zum Beispiel durch einen Hinweis. Diese Prüfung läuft immer aktiv, erfordert keine Einwilligung und speichert keine Daten.' })}
                </p>
                <p className="text-xs text-slate-400">
                  {t('adult:safety.langFilterNote', { defaultValue: 'Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am Schutz von Kindern).' })}
                </p>
              </div>
            </div>
          </AccordionSection>

          <AccordionSection
            title={t('adult:accordions.analytics.title', { defaultValue: 'Qualitätssicherung' })}
            subtitle={t('adult:accordions.analytics.subtitle', { defaultValue: 'Freiwillige Daten zur Verbesserung der App' })}
            open={openSections.analytics}
            onToggle={() => toggleSection('analytics')}
          >
            <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">

              {/* Erklärung */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed">
                <p className="font-semibold text-slate-900 mb-1">{t('adult:accordions.analytics.whyTitle', { defaultValue: 'Wofür sind diese Daten?' })}</p>
                <p>{t('adult:accordions.analytics.whyBody', { defaultValue: 'Wenn du zustimmst, speichert die App anonym, welche Story-Entscheidungen dein Kind trifft — ohne Text, ohne Namen. Diese Daten helfen uns, die Wirksamkeit der App zu verstehen und sie weiterzuentwickeln.' })}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {t('adult:accordions.analytics.whyNote', { defaultValue: 'Alle Daten bleiben lokal auf diesem Gerät. Du kannst sie jederzeit herunterladen oder löschen.' })}
                </p>
              </div>

              {/* Consent Toggle */}
              <div>
                <div className="text-sm font-semibold text-slate-900 mb-2">{t('adult:accordions.analytics.consentLabel', { defaultValue: 'Datenweitergabe zur Qualitätssicherung' })}</div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setConsent(true); setConsentStatus('granted'); }}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      consentStatus === 'granted'
                        ? 'bg-[var(--color-teal-700)] border-[var(--color-teal-700)] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t('adult:accordions.analytics.consentYes', { defaultValue: '✓ Ja, ich helfe gern' })}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setConsent(false); setConsentStatus('denied'); }}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      consentStatus === 'denied'
                        ? 'bg-slate-800 border-slate-800 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t('adult:accordions.analytics.consentNo', { defaultValue: 'Nein danke' })}
                  </button>
                </div>
                {consentStatus === 'granted' && (
                  <p className="mt-2 text-xs text-[var(--color-teal-700)]">
                    {t('adult:accordions.analytics.consentActiveNote', { defaultValue: 'Aktiv — Entscheidungsdaten werden lokal gespeichert.' })}
                  </p>
                )}
                {consentStatus === 'denied' && (
                  <p className="mt-2 text-xs text-slate-500">{t('adult:accordions.analytics.consentDeniedNote', { defaultValue: 'Deaktiviert — es werden keine Daten gespeichert.' })}</p>
                )}
              </div>

              {/* Stats */}
              {consentStatus === 'granted' && (
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{t('adult:accordions.analytics.statsHeading', { defaultValue: 'Gespeicherte Daten' })}</div>
                  <div className="text-sm text-slate-800">
                    {t('adult:accordions.analytics.statsDecisions', { defaultValue: 'Story-Entscheidungen erfasst:' })} <span className="font-extrabold">{decisionCount}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {t('adult:accordions.analytics.statsWhatStored', { defaultValue: 'Was gespeichert wird: Schritt-ID, Score (A/B/C), Themen-Tag, Anzahl Versuche, Datum.' })}<br />
                    {t('adult:accordions.analytics.statsWhatNot', { defaultValue: 'Was nicht gespeichert wird: Texteingaben, Namen, Standort.' })}
                  </p>
                </div>
              )}

              {/* Export / Share */}
              {consentStatus === 'granted' && decisionCount > 0 && (
                <div>
                  <div className="text-sm font-semibold text-slate-900 mb-2">{t('adult:accordions.analytics.shareTitle', { defaultValue: 'Daten teilen oder herunterladen' })}</div>
                  <p className="text-xs text-slate-500 mb-3">
                    {t('adult:accordions.analytics.shareHint', { defaultValue: 'Auf dem Handy öffnet sich der Share-Dialog — du kannst die Datei per E-Mail oder einem anderen Kanal senden. Auf dem Computer wird eine JSON-Datei heruntergeladen.' })}
                  </p>
                  <button
                    type="button"
                    disabled={shareStatus === 'sharing'}
                    onClick={async () => {
                      setShareStatus('sharing');
                      const completed = Object.entries(profile.progress?.completedChapters ?? {})
                        .filter(([, done]) => done)
                        .map(([key]) => key);
                      const result = await shareOrDownloadAnalytics({
                        chaptersCompleted: completed,
                        currentEpisodeId: profile.progress?.current?.episodeId,
                        themePoints: profile.progress?.themePoints ?? {},
                      });
                      setShareStatus(result === 'error' ? 'error' : 'done');
                      setTimeout(() => setShareStatus('idle'), 4000);
                    }}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {shareStatus === 'sharing'
                      ? t('adult:accordions.analytics.shareBusy', { defaultValue: 'Wird vorbereitet …' })
                      : t('adult:accordions.analytics.shareButton', { defaultValue: '📤 Daten teilen / herunterladen' })}
                  </button>
                  {shareStatus === 'done' && (
                    <p className="mt-2 text-xs text-emerald-700">{t('adult:accordions.analytics.shareDone', { defaultValue: 'Erfolgreich geteilt oder heruntergeladen.' })}</p>
                  )}
                  {shareStatus === 'error' && (
                    <p className="mt-2 text-xs text-red-700">{t('adult:accordions.analytics.shareError', { defaultValue: 'Fehler beim Teilen. Bitte nochmal versuchen.' })}</p>
                  )}
                </div>
              )}

              {/* Löschen */}
              {consentStatus === 'granted' && decisionCount > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  {analyticsClearDone ? (
                    <p className="text-sm text-emerald-700">{t('adult:accordions.analytics.clearDone', { defaultValue: 'Alle Analysedaten wurden gelöscht.' })}</p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        clearAnalytics();
                        setDecisionCount(0);
                        setAnalyticsClearDone(true);
                      }}
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      {t('adult:accordions.analytics.clearButton', { defaultValue: 'Analysedaten löschen' })}
                    </button>
                  )}
                </div>
              )}
            </section>
          </AccordionSection>

          <AccordionSection
            title={t('adult:accordions.transparency.title', { defaultValue: 'Datenschutz & Transparenz' })}
            subtitle={t('adult:accordions.transparency.subtitle', { defaultValue: 'Welche Daten lokal gespeichert werden' })}
            badge={t('adult:accordions.transparency.badge', { defaultValue: '1 Bereich' })}
            open={openSections.transparency}
            onToggle={() => toggleSection('transparency')}
          >
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                {t('adult:privacy.title', { defaultValue: 'Datenschutz & gespeicherte Daten' })}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {t('adult:privacy.intro', {
                  defaultValue:
                    'Diese App speichert alle Daten ausschließlich lokal auf diesem Gerät. Es werden keine Daten an Server übertragen oder weitergegeben.',
                })}
              </p>

              <div className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-4">
                {[
                  {
                    label: t('adult:privacy.items.profile', { defaultValue: 'Kinderprofil' }),
                    detail: t('adult:privacy.items.profileDetail', {
                      defaultValue: 'Avatar, Münzen, Sticker, Abzeichen',
                    }),
                  },
                  {
                    label: t('adult:privacy.items.progress', { defaultValue: 'Lernfortschritt' }),
                    detail: t('adult:privacy.items.progressDetail', {
                      defaultValue:
                        'Abgeschlossene Kapitel, Anzahl der behandelten Themen in der Story',
                    }),
                  },
                  {
                    label: t('adult:privacy.items.traces', { defaultValue: 'Entwicklungsbereiche' }),
                    detail: t('adult:privacy.items.tracesDetail', {
                      defaultValue: 'Reaktionen auf Situationen in der Story (lokal, anonym)',
                    }),
                  },
                  {
                    label: t('adult:privacy.items.passcode', { defaultValue: 'Verwaltungspasswort' }),
                    detail: t('adult:privacy.items.passcodeDetail', {
                      defaultValue: 'Als SHA-256-Hash – nicht lesbar, nur lokal',
                    }),
                  },
                  {
                    label: t('adult:privacy.items.diary', { defaultValue: 'Tagebuch' }),
                    detail: t('adult:privacy.items.diaryDetail', {
                      defaultValue:
                        'Persönliche Einträge des Kindes (lokal, PIN-geschützt möglich)',
                    }),
                  },
                  {
                    label: t('adult:privacy.items.settings', { defaultValue: 'App-Einstellungen' }),
                    detail: t('adult:privacy.items.settingsDetail', {
                      defaultValue: 'Spracheinstellung, Eule-Modus',
                    }),
                  },
                  {
                    label: t('adult:accordions.analytics.privacyLabel', { defaultValue: 'Qualitätssicherung (optional)' }),
                    detail: t('adult:accordions.analytics.privacyDetail', { defaultValue: 'Nur bei Zustimmung: anonyme Entscheidungsdaten (Schritt-ID, Score, Thema, Datum). Kein Freitext, kein Name. Lokal gespeichert, manuell exportierbar.' }),
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-teal-400)]" />
                    <span>
                      <span className="font-semibold text-slate-800">{item.label}:</span>{' '}
                      <span className="text-slate-600">{item.detail}</span>
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs text-slate-400">
                {t('adult:privacy.note', {
                  defaultValue:
                    'Wenn du diesen Browser-Speicher oder die App-Daten löschst, werden alle Daten unwiderruflich entfernt.',
                })}
              </p>

              <p className="mt-3 text-xs text-slate-500">
                <Link
                  to="/datenschutzhinweise"
                  className="underline text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
                >
                  Vollständige Datenschutzhinweise für Sorgeberechtigte →
                </Link>
              </p>

              <p className="mt-1 text-xs text-slate-500">
                <Link
                  to="/datenschutz-kinder"
                  className="underline text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
                >
                  Datenschutz – für Kinder erklärt →
                </Link>
              </p>
            </section>
          </AccordionSection>

          <AccordionSection
            title={t('adult:accordions.protection.title', { defaultValue: 'Schutz & Sicherung' })}
            subtitle={t('adult:accordions.protection.subtitle', { defaultValue: 'Passcode, Tagebuchschutz und Sicherungsdatei' })}
            badge={t('adult:accordions.protection.badge', { defaultValue: '3 Bereiche' })}
            open={openSections.protection}
            onToggle={() => toggleSection('protection')}
          >
            <div className="space-y-6">
              {hasParentPasscode() && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {t('adult:parent.changeTitle', { defaultValue: 'Passcode ändern' })}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {t('adult:parent.changeHint', {
                      defaultValue: 'Gib zuerst den aktuellen Passcode ein, dann den neuen.',
                    })}
                  </p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="text-xs text-slate-500">
                        {t('adult:parent.changeCurrent', { defaultValue: 'Aktueller Passcode' })}
                      </label>
                      <input
                        type="password"
                        value={changeCurrentPass}
                        onChange={(e) => setChangeCurrentPass(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500">
                        {t('adult:parent.changeNew', {
                          defaultValue: 'Neuer Passcode (mind. 6 Zeichen)',
                        })}
                      </label>
                      <input
                        type="password"
                        value={changeNewPass}
                        onChange={(e) => setChangeNewPass(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500">
                        {t('adult:parent.changeRepeat', {
                          defaultValue: 'Neuer Passcode wiederholen',
                        })}
                      </label>
                      <input
                        type="password"
                        value={changeNewPassRepeat}
                        onChange={(e) => setChangeNewPassRepeat(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>
                  </div>

                  {changePassError && (
                    <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                      {changePassError}
                    </div>
                  )}
                  {changePassSuccess && (
                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                      {t('adult:parent.changeSuccess', {
                        defaultValue: 'Passcode wurde erfolgreich geändert.',
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleChangePasscode}
                    className="mt-4 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    {t('adult:parent.changeSave', { defaultValue: 'Passcode ändern' })}
                  </button>
                </section>
              )}

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:diary.title', { defaultValue: 'Kinder-Tagebuch' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:diary.body', {
                    defaultValue:
                      'Das persönliche Tagebuch deines Kindes kann mit einem PIN geschützt werden. Wenn dein Kind seinen PIN vergessen hat, kannst du ihn hier zurücksetzen. Die Einträge bleiben dabei erhalten.',
                  })}
                </p>

                <div className="mt-4">
                  {!diaryPinExists ? (
                    <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-500">
                      {t('adult:diary.noPin', {
                        defaultValue: 'Das Tagebuch ist aktuell nicht mit einem PIN geschützt.',
                      })}
                    </div>
                  ) : diaryPinResetDone ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                      {t('adult:diary.resetDone', {
                        defaultValue:
                          'PIN wurde zurückgesetzt. Dein Kind kann beim nächsten Öffnen einen neuen PIN festlegen.',
                      })}
                    </div>
                  ) : (
                    <>
                      <div className="mb-3 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                        {t('adult:diary.resetWarning', {
                          defaultValue:
                            'Der Tagebuch-PIN wird gelöscht. Alle Einträge bleiben erhalten.',
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={handleDiaryPinReset}
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                      >
                        {t('adult:diary.resetButton', {
                          defaultValue: 'Tagebuch-PIN zurücksetzen',
                        })}
                      </button>
                    </>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:transfer.title', { defaultValue: 'Spielstand übertragen' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:transfer.body', {
                    defaultValue:
                      'Übertrage Fortschritt und Einstellungen zwischen Browser und App oder auf ein anderes Gerät – per Link, ohne Datei.',
                  })}
                </p>
                <div className="mt-5">
                  <TransferExportPanel />
                </div>

                <div className="mt-5">
                  <div className="text-sm font-semibold text-slate-700 mb-2">📋 Link einlösen</div>
                  <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                    Spielstand-Link aus dem Browser oder einem anderen Gerät hier einfügen:
                  </p>
                  <TransferImportPanel />
                </div>

                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed">
                  📲{' '}
                  <strong>App noch nicht installiert?</strong>{' '}
                  Als installierte App auf dem Home-Bildschirm läuft Amy Surfwing schneller und der Spielstand bleibt stabiler.{' '}
                  <Link to="/install" className="font-semibold text-[var(--color-teal-700)] hover:underline">
                    Anleitung ansehen →
                  </Link>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">24 Sicherungswörter notieren</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Die 24 Wörter sind der Schlüssel zu deinem Kauf und zur Sicherungsdatei. Einmalig aufschreiben und sicher aufbewahren — damit du alles auf einem neuen Gerät wiederherstellen kannst.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  {needsBackup ? (
                    <button
                      type="button"
                      onClick={() => setShowIdentityBackup(true)}
                      className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      Wörter jetzt sichern →
                    </button>
                  ) : (
                    <>
                      <span className="text-sm text-teal-700 font-semibold">✓ Bereits gesichert</span>
                      <button
                        type="button"
                        onClick={() => setShowIdentityBackup(true)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        Wörter nochmals anzeigen
                      </button>
                    </>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">Kauf wiederherstellen</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Neues Gerät oder App neu installiert? Gib deine 24 Sicherungswörter ein — dein Kauf ist danach sofort wieder verfügbar.
                </p>
                <button
                  type="button"
                  onClick={() => setShowRestoreModal(true)}
                  className="mt-4 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Aus 24 Sicherungswörtern wiederherstellen
                </button>
                <p className="mt-3 text-xs text-slate-500">
                  Danach Spielstand und Chatverläufe über die Sicherungsdatei unten wiederherstellen.
                </p>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:backup.title', { defaultValue: 'Alles sichern' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:backup.body', {
                    defaultValue:
                      'Die Sicherungsdatei enthält alle Profildaten, den Spielfortschritt, Sticker, Tagebuch und Chatverläufe. Sie ist mit den 24 Sicherungswörtern verschlüsselt und kann nur damit wieder geöffnet werden. Das Verwaltungspasswort wird einmalig neu eingerichtet — du kannst dasselbe verwenden.',
                  })}
                </p>

                <div className="mt-5">
                  <div className="text-sm font-semibold text-slate-800">
                    {t('adult:backup.exportTitle', { defaultValue: 'Sicherungsdatei erstellen' })}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {t('adult:backup.exportHint', {
                      defaultValue:
                        'Lädt eine verschlüsselte Datei herunter. Zum Wiederherstellen werden die 24 Sicherungswörter benötigt.',
                    })}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const identity = loadIdentity();
                      if (identity?.mnemonic) exportBackup(identity.mnemonic);
                    }}
                    className="mt-3 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    {t('adult:backup.exportButton', { defaultValue: 'Sicherungsdatei herunterladen' })}
                  </button>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-5">
                  <div className="text-sm font-semibold text-slate-800">
                    {t('adult:backup.importTitle', { defaultValue: 'Sicherungsdatei einspielen' })}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {t('adult:backup.importHint', {
                      defaultValue:
                        'Zuerst die 24 Sicherungswörter wiederherstellen, dann die Datei auswählen. Bestehende Daten werden überschrieben.',
                    })}
                  </p>

                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
                    {importBusy
                      ? t('adult:backup.importing', { defaultValue: 'Wird importiert …' })
                      : t('adult:backup.importButton', {
                          defaultValue: 'Sicherungsdatei auswählen …',
                        })}
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="sr-only"
                      disabled={importBusy}
                      onChange={handleImportFile}
                    />
                  </label>

                  {importStatus && (
                    <div
                      className={`mt-3 rounded-xl border px-3 py-2 text-sm ${
                        importStatus.ok
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-red-200 bg-red-50 text-red-700'
                      }`}
                    >
                      {importStatus.ok
                        ? t('adult:backup.importSuccess', {
                            defaultValue:
                              'Backup eingespielt ({{count}} Einträge). App wird neu geladen …',
                            count: importStatus.restoredKeys,
                          })
                        : importStatus.error}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </AccordionSection>

          {/* Profile Management */}
          <ProfileManagementSection />

          <AccordionSection
            title={t('adult:accordions.danger.title', { defaultValue: 'Zurücksetzen & Löschen' })}
            subtitle={t('adult:accordions.danger.subtitle', { defaultValue: 'Sensible Aktionen mit möglichem Datenverlust' })}
            badge={t('adult:accordions.danger.badge', { defaultValue: '2 Aktionen' })}
            open={openSections.danger}
            onToggle={() => toggleSection('danger')}
            tone="danger"
          >
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">
                  {t('adult:reset.profileTitle', { defaultValue: 'Kinderprofil zurücksetzen' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:reset.profileBody', {
                    defaultValue:
                      'Löscht alle Lernfortschritte, Sticker, Münzen und Entwicklungsbereiche des Kindes. Das Verwaltungspasswort und die App-Einstellungen bleiben erhalten.',
                  })}
                </p>

                <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm text-amber-800">
                  {t('adult:reset.profileWarning', {
                    defaultValue:
                      'Diese Aktion kann nicht rückgängig gemacht werden. Alle Fortschritte gehen verloren.',
                  })}
                </div>

                {profileResetDone ? (
                  <p className="mt-4 text-sm font-semibold text-emerald-700">
                    {t('adult:reset.profileDone', {
                      defaultValue: 'Profil wird zurückgesetzt …',
                    })}
                  </p>
                ) : (
                  <>
                    <label className="mt-4 flex cursor-pointer select-none items-center gap-2">
                      <input
                        type="checkbox"
                        checked={profileResetConfirmed}
                        onChange={(e) => setProfileResetConfirmed(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-red-600"
                      />
                      <span className="text-sm text-slate-700">
                        {t('adult:reset.profileCheckbox', {
                          defaultValue:
                            'Ich verstehe, dass alle Kinderdaten unwiderruflich gelöscht werden.',
                        })}
                      </span>
                    </label>

                    <button
                      type="button"
                      disabled={!profileResetConfirmed}
                      onClick={handleResetProfile}
                      className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {t('adult:reset.profileButton', {
                        defaultValue: 'Kinderprofil jetzt zurücksetzen',
                      })}
                    </button>
                  </>
                )}
              </section>

              <section className="rounded-2xl border border-red-100 bg-white p-5">
                <h3 className="text-lg font-semibold text-red-800">
                  {t('adult:reset.allTitle', { defaultValue: 'Alle lokalen Daten löschen' })}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t('adult:reset.allBody', {
                    defaultValue:
                      'Löscht sämtliche auf diesem Gerät gespeicherten App-Daten – inklusive Kinderprofil, Verwaltungspasswort und App-Einstellungen. Entspricht einer vollständigen Datenlöschung gemäß DSGVO.',
                  })}
                </p>

                {deleteAllStep === 'idle' ? (
                  <button
                    type="button"
                    onClick={() => setDeleteAllStep('confirm')}
                    className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    {t('adult:reset.allButton', { defaultValue: 'Alle Daten löschen …' })}
                  </button>
                ) : (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-800">
                      {t('adult:reset.allConfirmTitle', {
                        defaultValue: 'Bist du sicher?',
                      })}
                    </p>
                    <p className="mt-1 text-sm text-red-700">
                      {t('adult:reset.allConfirmBody', {
                        defaultValue:
                          'Nach dem Löschen sind alle Daten dieser App auf diesem Gerät unwiderruflich entfernt. Die App startet danach neu.',
                      })}
                    </p>

                    <label className="mt-3 flex cursor-pointer select-none items-center gap-2">
                      <input
                        type="checkbox"
                        checked={deleteAllConfirmed}
                        onChange={(e) => setDeleteAllConfirmed(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-red-600"
                      />
                      <span className="text-sm text-red-800">
                        {t('adult:reset.allCheckbox', {
                          defaultValue: 'Ja, ich möchte alle Daten unwiderruflich löschen.',
                        })}
                      </span>
                    </label>

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={!deleteAllConfirmed}
                        onClick={handleDeleteAll}
                        className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t('adult:reset.allConfirmButton', {
                          defaultValue: 'Jetzt alles löschen',
                        })}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteAllStep('idle');
                          setDeleteAllConfirmed(false);
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {t('adult:reset.allCancel', { defaultValue: 'Abbrechen' })}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </AccordionSection>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            {t('adult:ai.note', {
              defaultValue: 'Änderungen werden automatisch gespeichert.',
            })}
          </div>

          <button
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"
            onClick={() => {
              lockParentNow();
              window.history.back();
            }}
          >
            {t('adult:adult.lockNow')}
          </button>
        </div>
      </div>
      {showRestoreModal && (
        <RestoreIdentityModal
          onDone={() => setShowRestoreModal(false)}
          onCancel={() => setShowRestoreModal(false)}
        />
      )}
    </Layout>
  );
}

function TakeoverToggle({
  label,
  sub,
  value,
  onChange,
}: {
  label: string;
  sub: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={[
          'relative shrink-0 h-7 w-12 rounded-full border-2 transition-colors focus:outline-none',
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
  );
}