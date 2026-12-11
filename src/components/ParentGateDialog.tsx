// src/components/ParentGateDialog.tsx
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import {
  hasParentPasscode,
  lockParentNow,
  resetParentPasscode,
  setParentPasscode,
  verifyParentPasscode,
} from '../settings/parentLock';
import { loadIdentity } from '../identity/storage';

const FAILED_ATTEMPTS_BEFORE_HINT = 3;

function normalizeWords(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}

type Props = {
  open: boolean;
  onClose: () => void;
  onUnlocked: () => void;
};

export default function ParentGateDialog({ open, onClose, onUnlocked }: Props) {
  const { t } = useTranslation('adult');

  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [legalConfirmed, setLegalConfirmed] = useState(false);

  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryWords, setRecoveryWords] = useState('');
  const [recoveryErr, setRecoveryErr] = useState<string | null>(null);
  const [recoveryVerified, setRecoveryVerified] = useState(false);

  const hasPass = hasParentPasscode();

  const title = useMemo(() => {
    if (recoveryVerified) return 'Neuen Passcode festlegen';
    if (showRecovery) return 'Mit 24 Wörtern zurücksetzen';
    return hasPass ? t('parent.titleUnlock') : t('parent.titleSetup');
  }, [hasPass, recoveryVerified, showRecovery, t]);

  if (!open) return null;

  const close = () => {
    setPass('');
    setPass2('');
    setErr(null);
    setBusy(false);
    setFailedAttempts(0);
    setLegalConfirmed(false);
    setShowRecovery(false);
    setRecoveryWords('');
    setRecoveryErr(null);
    setRecoveryVerified(false);
    onClose();
  };

  const doUnlock = async () => {
    setErr(null);
    setBusy(true);
    try {
      // Streng: Das Passwort wird immer abgefragt. Es gibt keine offene
      // Zeitspanne mehr, in der z. B. ein Kind ohne Passwort weiterkommt.
      if (!hasPass || recoveryVerified) {
        if (pass !== pass2) {
          setErr(t('parent.errorMismatch'));
          return;
        }
        const ok = await setParentPasscode(pass);
        if (!ok) {
          setErr(t('parent.errorTooShort'));
          return;
        }
        // Freigabe nur für genau diesen Vorgang (onUnlocked), danach gesperrt
        lockParentNow();
        onUnlocked();
        close();
        return;
      }

      const ok = await verifyParentPasscode(pass);
      if (!ok) {
        setFailedAttempts((prev) => prev + 1);
        setErr(t('parent.errorWrong'));
        return;
      }
      lockParentNow();
      onUnlocked();
      close();
    } finally {
      setBusy(false);
    }
  };

  const doRecoveryVerify = () => {
    const identity = loadIdentity();
    if (!identity) {
      setRecoveryErr(
        'Keine gespeicherten Sicherheitswörter gefunden. Bitte wende dich an hello@amysurfwing.de'
      );
      return;
    }
    if (normalizeWords(recoveryWords) !== normalizeWords(identity.mnemonic)) {
      setRecoveryErr('Die Wörter stimmen nicht überein. Bitte prüfe die Schreibweise.');
      return;
    }
    resetParentPasscode();
    setRecoveryErr(null);
    setRecoveryVerified(true);
  };

  // Per Portal in <body>, damit Kopfleiste/Menü die Abfrage nie verdecken
  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-[420px] max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-4 shadow-xl">
        <div className="text-lg font-semibold">{title}</div>

        {/* Recovery: 24-Wörter-Eingabe */}
        {showRecovery && !recoveryVerified ? (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-slate-600">
              Gib deine 24 Sicherheitswörter ein, die du beim Kauf notiert oder gespeichert hast.
            </p>
            <textarea
              value={recoveryWords}
              onChange={(e) => { setRecoveryWords(e.target.value); setRecoveryErr(null); }}
              rows={4}
              placeholder="Alle 24 Wörter, durch Leerzeichen getrennt …"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none"
            />
            {recoveryErr && <p className="text-sm text-red-600">{recoveryErr}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={doRecoveryVerify}
                disabled={!recoveryWords.trim()}
                className="flex-1 rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Überprüfen
              </button>
              <button
                type="button"
                onClick={() => { setShowRecovery(false); setRecoveryErr(null); setRecoveryWords(''); }}
                className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50"
              >
                Zurück
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-2 text-sm text-slate-600">
              {recoveryVerified
                ? 'Passcode zurückgesetzt. Bitte neuen Passcode vergeben.'
                : hasPass
                ? t('parent.bodyUnlock')
                : t('parent.bodySetup')}
            </div>

            <div className="mt-4 space-y-2">
              <label className="text-xs text-slate-500">
                {recoveryVerified ? 'Neuer Passcode (mind. 6 Zeichen)' : t('parent.passLabel')}
              </label>
              <input
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-[16px]"
                placeholder={t('parent.passPlaceholder')}
              />

              {(!hasPass || recoveryVerified) && (
                <>
                  <label className="text-xs text-slate-500">{t('parent.passLabel2')}</label>
                  <input
                    type="password"
                    value={pass2}
                    onChange={(e) => setPass2(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-[16px]"
                    placeholder={t('parent.passPlaceholder2')}
                  />
                </>
              )}

              {err && <div className="text-sm text-red-600">{err}</div>}
            </div>

            {!hasPass && !recoveryVerified && (
              <label className="mt-3 flex items-start gap-3 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={legalConfirmed}
                  onChange={e => setLegalConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
                />
                <span className="text-xs text-slate-600 leading-snug">
                  {t('parent.legalConfirm', { defaultValue: 'Ich bin sorgeberechtigt und richte dieses Gerät für ein Kind ein.' })}
                </span>
              </label>
            )}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50"
                onClick={close}
                disabled={busy}
              >
                {t('parent.cancel')}
              </button>
              <button
                className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
                onClick={doUnlock}
                disabled={busy || (!hasPass && !legalConfirmed && !recoveryVerified)}
              >
                {recoveryVerified
                  ? 'Neuen Passcode setzen'
                  : hasPass
                  ? t('parent.unlock')
                  : t('parent.setup')}
              </button>
            </div>

            {hasPass && failedAttempts >= FAILED_ATTEMPTS_BEFORE_HINT && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => { setShowRecovery(true); setErr(null); }}
                  className="w-full text-center text-xs font-semibold text-teal-700 hover:underline"
                >
                  Mit 24 Sicherheitswörtern zurücksetzen →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
