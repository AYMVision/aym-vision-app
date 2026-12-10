// src/components/ProfileSwitcherModal.tsx
// Bottom-Sheet Modal für Profilwechsel innerhalb der App.

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AvatarLookCircle from './AvatarLookCircle';
import {
  loadProfilesIndex,
  switchToProfile,
  verifyProfilePin,
  createProfile,
  setProfilePin,
  type ProfileMeta,
} from '../profile/profileIndex';
import { useProfile } from '../profile/useProfile';
import { initIdentity } from '../identity/useIdentity';
import { isEducationMode, loadSettings } from '../settings/appSettings';
import { loadIdentity } from '../identity/storage';
import { aymFetch } from '../identity/handshake';
import { refreshOwnership } from '../shop/ownership';
import { parseVoucherInput, scanFromVideo } from '../shop/qrScanner';
import { isIndividualSchoolCodes } from '../settings/schoolVoucherMode';
import ParentGateDialog from './ParentGateDialog';

// PIN-Fehlversuch-Tracking: nach 5 Versuchen 30s Sperre, nach 10 Versuchen 5 Min.
function getPinFailData(profileId: string): { attempts: number; lockedUntil: number } {
  try {
    const raw = localStorage.getItem(`aym_pin_fail_${profileId}`);
    return raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: 0 };
  } catch { return { attempts: 0, lockedUntil: 0 }; }
}
function setPinFailData(profileId: string, data: { attempts: number; lockedUntil: number }) {
  localStorage.setItem(`aym_pin_fail_${profileId}`, JSON.stringify(data));
}
function clearPinFailData(profileId: string) {
  localStorage.removeItem(`aym_pin_fail_${profileId}`);
}

type Phase =
  | 'list'
  | 'pin'
  | 'licenseConfirm'
  | 'newProfile'
  | 'licenseSuccess'
  | 'childCode'
  | 'newProfilePinAsk'
  | 'newProfilePinEnter'
  | 'newProfilePinConfirm';

type Props = {
  onClose: () => void;
  onSwitched: () => void;
};

export default function ProfileSwitcherModal({ onClose, onSwitched }: Props) {
  const navigate = useNavigate();
  const { reloadProfile } = useProfile();
  const profiles = loadProfilesIndex();
  const [phase, setPhase] = useState<Phase>('list');
  const [selectedProfile, setSelectedProfile] = useState<ProfileMeta | null>(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCreatedId, setNewCreatedId] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newPinFirst, setNewPinFirst] = useState('');
  const [pinMismatch, setPinMismatch] = useState(false);
  const [adminGateOpen, setAdminGateOpen] = useState(false);
  const [licenseRemaining, setLicenseRemaining] = useState<number | null>(null);
  const [licenseBusy, setLicenseBusy] = useState(false);
  const [licenseError, setLicenseError] = useState<string | null>(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);

  // Einzel-Code pro Kind (Schulmodus, SCHOOL_VOUCHER_MODE = 'individual')
  const [childCodeInput, setChildCodeInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopCamera = useCallback(() => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);
  useEffect(() => {
    if (phase !== 'childCode') stopCamera();
  }, [phase, stopCamera]);

  useEffect(() => {
    if (lockSecondsLeft <= 0) return;
    const id = setTimeout(() => setLockSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [lockSecondsLeft]);

  // ── existing profile login ────────────────────────────────────────────────

  function handleSelect(p: ProfileMeta) {
    if (p.pinHash) {
      const failData = getPinFailData(p.id);
      const remaining = Math.ceil((failData.lockedUntil - Date.now()) / 1000);
      setSelectedProfile(p);
      setPin('');
      setPinError(false);
      setLockSecondsLeft(remaining > 0 ? remaining : 0);
      setPhase('pin');
    } else {
      switchToProfile(p.id);
      initIdentity();
      reloadProfile();
      onSwitched();
    }
  }

  function handlePinDigit(digit: string) {
    if (!selectedProfile || pin.length >= 4 || lockSecondsLeft > 0) return;
    const next = pin + digit;
    setPin(next);
    setPinError(false);
    if (next.length === 4) {
      setTimeout(async () => {
        const ok = await verifyProfilePin(selectedProfile.id, next);
        if (ok) {
          clearPinFailData(selectedProfile.id);
          switchToProfile(selectedProfile.id);
          initIdentity();
          reloadProfile();
          onSwitched();
        } else {
          const data = getPinFailData(selectedProfile.id);
          const attempts = data.attempts + 1;
          let lockedUntil = 0;
          if (attempts >= 10) lockedUntil = Date.now() + 5 * 60 * 1000;
          else if (attempts >= 5) lockedUntil = Date.now() + 30 * 1000;
          setPinFailData(selectedProfile.id, { attempts, lockedUntil });
          if (lockedUntil > 0) setLockSecondsLeft(Math.ceil((lockedUntil - Date.now()) / 1000));
          setPinError(true);
          setPin('');
        }
      }, 100);
    }
  }

  // ── new profile creation ──────────────────────────────────────────────────

  function handleConfirmName() {
    const name = newName.trim();
    if (!name) return;
    const meta = createProfile(name);
    switchToProfile(meta.id);
    initIdentity();
    setNewCreatedId(meta.id);
    setNewPin('');
    setNewPinFirst('');
    setPinMismatch(false);
    setPhase('newProfilePinAsk');
  }

  async function handleConfirmNameEdu() {
    const name = newName.trim();
    if (!name) return;
    setLicenseBusy(true);
    setLicenseError(null);
    try {
      const meta = createProfile(name);
      switchToProfile(meta.id);
      initIdentity();
      setNewCreatedId(meta.id);

      if (isIndividualSchoolCodes()) {
        // Jedes Kind löst seine eigene Code-Karte ein
        setChildCodeInput('');
        setPhase('childCode');
        return;
      }

      const schoolVoucherId = loadSettings().schoolVoucherId;
      if (schoolVoucherId) {
        const { deriveBackendProfileId } = await import('../identity/keys');
        const currentIdentity = loadIdentity();
        if (currentIdentity) {
          const backendProfileId = deriveBackendProfileId(currentIdentity.mnemonic);
          const body = JSON.stringify({ voucherId: schoolVoucherId, profileId: backendProfileId, termsVersion: null });
          const res = await aymFetch('/api/v1/extension/aym-vision/voucher/redeem', { method: 'POST', body });
          if (res.ok) {
            const data = await res.json();
            setLicenseRemaining(typeof data.remainingUses === 'number' ? data.remainingUses : null);
            await refreshOwnership();
            setNewPin('');
            setNewPinFirst('');
            setPinMismatch(false);
            setPhase('licenseSuccess');
            return;
          } else if (res.status === 409) {
            // already owned by this profile — still OK
            await refreshOwnership();
            setLicenseRemaining(null);
            setNewPin('');
            setNewPinFirst('');
            setPinMismatch(false);
            setPhase('licenseSuccess');
            return;
          } else if (res.status === 404) {
            setLicenseError('Alle Lizenzen sind vergeben. Bitte neuen Code im Verwaltungsbereich hinterlegen.');
            setPhase('list');
            return;
          }
        }
      }
      // No school voucher configured — proceed without license redemption
      setNewPin('');
      setNewPinFirst('');
      setPinMismatch(false);
      setPhase('newProfilePinAsk');
    } finally {
      setLicenseBusy(false);
    }
  }

  async function redeemChildCode(voucherId: string) {
    setLicenseBusy(true);
    setLicenseError(null);
    try {
      const identity = loadIdentity() ?? (await initIdentity());
      if (!identity) {
        setLicenseError('Profil ist noch nicht bereit. Bitte kurz warten und noch einmal versuchen.');
        return;
      }
      const { deriveBackendProfileId } = await import('../identity/keys');
      const backendProfileId = deriveBackendProfileId(identity.mnemonic);
      const body = JSON.stringify({ voucherId, profileId: backendProfileId, termsVersion: null });
      const res = await aymFetch('/api/v1/extension/aym-vision/voucher/redeem', { method: 'POST', body });
      if (res.ok || res.status === 409) {
        // 409 = dieses Profil hat den Zugang schon — auch OK
        await refreshOwnership();
        setLicenseRemaining(null);
        setNewPin('');
        setNewPinFirst('');
        setPinMismatch(false);
        setPhase('licenseSuccess');
        return;
      }
      if (res.status === 404) {
        setLicenseError('Dieser Code ist ungültig oder wurde schon benutzt. Bitte nimm eine andere Karte oder frag deine Lehrkraft.');
      } else {
        setLicenseError(`Das hat nicht geklappt (Fehler ${res.status}). Bitte noch einmal versuchen.`);
      }
    } catch {
      setLicenseError('Keine Verbindung zum Server. Bitte Internet prüfen und noch einmal versuchen.');
    } finally {
      setLicenseBusy(false);
    }
  }

  function handleChildCodeSubmit() {
    const id = parseVoucherInput(childCodeInput);
    if (!id) {
      setLicenseError('Das sieht nicht wie ein gültiger Code aus. Bitte genau abtippen oder die Karte scannen.');
      return;
    }
    void redeemChildCode(id);
  }

  async function startCamera() {
    setLicenseError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        void videoRef.current.play();
      }
      setScanning(true);
      scanIntervalRef.current = setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        const result = await scanFromVideo(videoRef.current);
        if ('voucherId' in result) {
          stopCamera();
          setChildCodeInput(result.voucherId);
          void redeemChildCode(result.voucherId);
        }
      }, 800);
    } catch {
      setLicenseError('Kamera nicht verfügbar – bitte den Code unter dem QR-Code abtippen.');
    }
  }

  function handleSkipPin() {
    reloadProfile();
    onSwitched();
    navigate('/stories');
  }

  function handleNewPinDigit(digit: string) {
    if (newPin.length >= 4) return;
    const next = newPin + digit;
    setNewPin(next);
    setPinMismatch(false);
    if (next.length === 4) {
      if (phase === 'newProfilePinEnter') {
        setTimeout(() => {
          setNewPinFirst(next);
          setNewPin('');
          setPhase('newProfilePinConfirm');
        }, 150);
      } else if (phase === 'newProfilePinConfirm') {
        setTimeout(async () => {
          if (next === newPinFirst) {
            await setProfilePin(newCreatedId, next);
            reloadProfile();
            onSwitched();
            navigate('/stories');
          } else {
            setPinMismatch(true);
            setNewPin('');
            setPhase('newProfilePinEnter');
            setNewPinFirst('');
          }
        }, 150);
      }
    }
  }

  // ── shared sub-components ─────────────────────────────────────────────────

  function PinDots({ value, error }: { value: string; error?: boolean }) {
    return (
      <div className="flex gap-3 justify-center">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full border-2 transition-colors ${
              value.length > i
                ? error ? 'bg-red-400 border-red-400' : 'bg-violet-500 border-violet-500'
                : 'border-slate-300 bg-white'
            }`}
          />
        ))}
      </div>
    );
  }

  function Numpad({ onDigit, onBack }: { onDigit: (d: string) => void; onBack: () => void }) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onDigit(String(n))}
            className="h-12 rounded-xl bg-slate-50 border border-slate-200 text-lg font-semibold text-slate-800 hover:bg-slate-100 active:scale-95 transition-transform"
          >
            {n}
          </button>
        ))}
        <div />
        <button
          type="button"
          onClick={() => onDigit('0')}
          className="h-12 rounded-xl bg-slate-50 border border-slate-200 text-lg font-semibold text-slate-800 hover:bg-slate-100 active:scale-95 transition-transform"
        >
          0
        </button>
        <button
          type="button"
          onClick={onBack}
          className="h-12 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100 active:scale-95 transition-transform"
        >
          ⌫
        </button>
      </div>
    );
  }

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-md bg-white rounded-t-3xl px-5 pt-5 pb-10 shadow-2xl">
        {/* Handle */}
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-5" />

        {/* ── list ── */}
        {phase === 'list' && (
          <>
            <h2 className="text-base font-bold text-slate-900 mb-4">Profil wechseln</h2>
            <div className="space-y-2">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelect(p)}
                  className="w-full flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 hover:bg-violet-50 hover:border-violet-200 active:scale-[0.98] transition-all text-left"
                >
                  <AvatarLookCircle avatarBaseId={p.avatarBaseId} size={40} alt={p.displayName} className="flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{p.displayName}</div>
                    {p.pinHash && <div className="text-xs text-slate-400">🔒 PIN</div>}
                  </div>
                  <span className="text-slate-300">›</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setNewName('');
                  setLicenseError(null);
                  if (isEducationMode()) {
                    setAdminGateOpen(true);
                  } else {
                    setPhase('newProfile');
                  }
                }}
                className="w-full rounded-2xl border-2 border-dashed border-slate-200 py-3 text-sm font-medium text-slate-500 hover:border-violet-300 hover:text-violet-600 transition-colors"
              >
                + Neues Profil
              </button>
              {licenseError && (
                <p className="text-xs text-red-600 text-center">{licenseError}</p>
              )}
            </div>
          </>
        )}

        {/* ── existing PIN ── */}
        {phase === 'pin' && selectedProfile && (
          <div className="text-center space-y-5">
            <div className="mx-auto border-2 border-slate-100 rounded-full" style={{ width: 64, height: 64 }}>
              <AvatarLookCircle avatarBaseId={selectedProfile.avatarBaseId} size={64} alt={selectedProfile.displayName} />
            </div>
            <div>
              <div className="font-bold text-slate-900">{selectedProfile.displayName}</div>
              <div className="text-sm text-slate-500">PIN eingeben</div>
            </div>

            <PinDots value={pin} error={pinError} />
            {pinError && lockSecondsLeft === 0 && <div className="text-sm text-red-500">Falscher PIN</div>}
            {lockSecondsLeft > 0 ? (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-semibold text-center">
                Zu viele Versuche — warte {lockSecondsLeft} s
              </div>
            ) : (
              <Numpad
                onDigit={handlePinDigit}
                onBack={() => { setPin((p) => p.slice(0, -1)); setPinError(false); }}
              />
            )}

            <button
              type="button"
              onClick={() => { setPhase('list'); setPin(''); setPinError(false); }}
              className="text-sm text-slate-400 hover:text-slate-600"
            >
              ← Zurück
            </button>
          </div>
        )}

        {/* ── edu: license confirm ── */}
        {phase === 'licenseConfirm' && (
          <div className="space-y-4">
            <div className="text-4xl text-center">🎟️</div>
            <h2 className="text-base font-bold text-slate-900 text-center">Neues Profil anlegen?</h2>
            <p className="text-sm text-slate-500 text-center leading-snug">
              {isIndividualSchoolCodes()
                ? 'Halte die Code-Karte für dieses Kind bereit. Sie wird gleich gescannt.'
                : 'Dieser Schritt verbraucht eine Lizenz des Schul-Codes.'}
            </p>
            <button
              type="button"
              onClick={() => setPhase('newProfile')}
              className="w-full rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
            >
              Fortfahren
            </button>
            <button
              type="button"
              onClick={() => setPhase('list')}
              className="w-full text-sm text-slate-400 hover:text-slate-600 text-center"
            >
              Abbrechen
            </button>
          </div>
        )}

        {/* ── edu: license success ── */}
        {phase === 'licenseSuccess' && (
          <div className="text-center space-y-4">
            <div className="text-4xl">✅</div>
            <div className="font-bold text-slate-900">Profil angelegt ✓</div>
            {licenseRemaining !== null && (
              <div className="text-sm text-slate-500">
                Noch {licenseRemaining} Lizenz{licenseRemaining !== 1 ? 'en' : ''} verfügbar
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setNewPin('');
                setNewPinFirst('');
                setPinMismatch(false);
                setPhase('newProfilePinAsk');
              }}
              className="w-full rounded-2xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
            >
              Weiter →
            </button>
          </div>
        )}

        {/* ── edu: eigene Code-Karte scannen (Einzel-Codes) ── */}
        {phase === 'childCode' && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl">🎟️</div>
              <h2 className="mt-1 text-base font-bold text-slate-900">Code-Karte scannen</h2>
              <p className="text-sm text-slate-500 leading-snug">
                Jede Karte funktioniert nur einmal.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden bg-black aspect-[4/3] relative">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
              {!scanning && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    disabled={licenseBusy}
                    className="px-5 py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 disabled:opacity-50 transition-colors"
                  >
                    📷 Karte scannen
                  </button>
                </div>
              )}
              {scanning && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-40 h-40 border-4 border-white/70 rounded-2xl" />
                </div>
              )}
            </div>

            <div className="text-center text-xs text-slate-400">oder Code abtippen</div>

            <div className="flex gap-2">
              <input
                type="text"
                value={childCodeInput}
                onChange={(e) => { setChildCodeInput(e.target.value); setLicenseError(null); }}
                onKeyDown={(e) => { if (e.key === 'Enter') handleChildCodeSubmit(); }}
                placeholder="z. B. 3f2a9c1e-7b4d-…"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="flex-1 min-w-0 rounded-xl border border-slate-300 px-3 py-2.5 text-[16px] font-mono focus:outline-none focus:ring-2 focus:ring-teal-300"
              />
              <button
                type="button"
                onClick={handleChildCodeSubmit}
                disabled={!childCodeInput.trim() || licenseBusy}
                className="shrink-0 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-40 transition-colors"
              >
                {licenseBusy ? '…' : 'Einlösen'}
              </button>
            </div>

            {licenseError && (
              <p className="text-sm text-red-600 text-center">{licenseError}</p>
            )}

            <button
              type="button"
              onClick={() => {
                stopCamera();
                setLicenseError('Das Profil wurde ohne Code angelegt. Den Code kannst du später im Verwaltungsbereich einlösen.');
                setPhase('list');
              }}
              className="w-full text-sm text-slate-400 hover:text-slate-600 text-center"
            >
              Abbrechen
            </button>
          </div>
        )}

        {/* ── new profile: name ── */}
        {phase === 'newProfile' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">Neues Profil</h2>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleConfirmName()}
              placeholder="Dein Chatname"
              maxLength={20}
              autoFocus
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <button
              type="button"
              onClick={() => {
                if (isEducationMode()) void handleConfirmNameEdu();
                else handleConfirmName();
              }}
              disabled={!newName.trim() || licenseBusy}
              className="w-full rounded-2xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-40 transition-colors"
            >
              {licenseBusy ? '…' : 'Weiter →'}
            </button>
            <button
              type="button"
              onClick={() => setPhase('list')}
              className="w-full text-sm text-slate-400 hover:text-slate-600 text-center"
            >
              ← Zurück
            </button>
          </div>
        )}

        {/* ── new profile: PIN ask ── */}
        {phase === 'newProfilePinAsk' && (
          <div className="text-center space-y-4">
            <div className="text-4xl">🔑</div>
            <div>
              <div className="font-bold text-slate-900">
                {isEducationMode() ? 'PIN vergeben (Pflicht)' : 'Möchtest du einen PIN?'}
              </div>
              <div className="text-sm text-slate-500 mt-1">Damit kommt niemand anderes in dein Profil.</div>
              {isEducationMode() ? (
                <div className="text-xs text-teal-700 bg-teal-50 rounded-xl px-3 py-2 mt-2">
                  Im Schulbetrieb ist ein PIN für jedes Profil erforderlich.
                </div>
              ) : (
                <div className="text-xs text-slate-400 mt-1">Sorgeberechtigte können deinen PIN jederzeit einsehen und anpassen.</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => { setNewPin(''); setPhase('newProfilePinEnter'); }}
              className="w-full rounded-2xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
            >
              PIN setzen
            </button>
            {!isEducationMode() && (
              <button
                type="button"
                onClick={handleSkipPin}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Jetzt nicht
              </button>
            )}
          </div>
        )}

        {/* ── new profile: PIN enter & confirm ── */}
        {(phase === 'newProfilePinEnter' || phase === 'newProfilePinConfirm') && (
          <div className="text-center space-y-5">
            <div>
              <div className="font-bold text-slate-900">
                {phase === 'newProfilePinConfirm' ? 'PIN bestätigen' : 'Wähle deinen PIN'}
              </div>
              <div className="text-sm text-slate-500 mt-1">
                {phase === 'newProfilePinConfirm' ? 'Noch einmal eingeben' : '4 Ziffern eingeben'}
              </div>
            </div>

            <PinDots value={newPin} error={pinMismatch} />
            {pinMismatch && <div className="text-sm text-red-500">Die PINs stimmen nicht überein. Nochmal versuchen.</div>}

            <Numpad
              onDigit={handleNewPinDigit}
              onBack={() => { setNewPin((p) => p.slice(0, -1)); setPinMismatch(false); }}
            />

            <button
              type="button"
              onClick={() => {
                setNewPin('');
                setNewPinFirst('');
                setPinMismatch(false);
                setPhase('newProfilePinAsk');
              }}
              className="text-sm text-slate-400 hover:text-slate-600"
            >
              ← Zurück
            </button>
          </div>
        )}
      </div>
    </div>

    <ParentGateDialog
      open={adminGateOpen}
      onClose={() => setAdminGateOpen(false)}
      onUnlocked={() => {
        setAdminGateOpen(false);
        setPhase('licenseConfirm');
      }}
    />
    </>
  );
}
