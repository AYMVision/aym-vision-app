// src/components/BackupSheetsPanel.tsx
// Verwaltungsbereich: Mitnahme-Blätter als PDF erzeugen und teilen.
// Pro Profil: 24 Wörter, QR-Code „24 Wörter“, QR-Code „Spielstand“ und Anleitung für die Eltern.
// scope 'all'    → alle Profile mit 24 Wörtern (Schule, ganze Familie)
// scope 'active' → nur das aktive Profil

import { useState } from 'react';
import { loadProfilesIndex } from '../profile/profileIndex';
import { getActiveProfileId } from '../profile/profileStorage';
import { buildBackupSheetsPdf, collectBackupSheetEntries, shareOrDownloadPdf } from '../shop/schoolPdf';
import {
  buildTransferPayloadForProfile,
  encodeTransferPayloadSilently,
  transferUrlFor,
} from '../common/transferLink';
import { encodeWordsQr } from '../move/wordsInput';

export default function BackupSheetsPanel({ scope = 'all' }: { scope?: 'all' | 'active' }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);

  const activeId = getActiveProfileId();
  const profiles = loadProfilesIndex().filter((p) => scope === 'all' || p.id === activeId);
  const available = collectBackupSheetEntries(profiles).length;

  async function handleExport() {
    setMessage(null);
    const pw = password.trim();
    if (pw && pw.length < 6) {
      setMessage({ text: 'Das Passwort muss mindestens 6 Zeichen haben (oder leer lassen).', tone: 'error' });
      return;
    }
    const entries = collectBackupSheetEntries(profiles).map((e) => ({
      ...e,
      wordsQr: encodeWordsQr(e.mnemonic),
      progressUrl: transferUrlFor(encodeTransferPayloadSilently(buildTransferPayloadForProfile(e.profileId, { lean: true }))),
    }));
    if (entries.length === 0) {
      setMessage({ text: 'Für dieses Profil gibt es keine 24 Wörter (keine gekaufte Staffel und kein eingelöster Code).', tone: 'error' });
      return;
    }
    setBusy(true);
    try {
      const blob = await buildBackupSheetsPdf(entries, pw || undefined);
      const date = new Date().toISOString().slice(0, 10);
      await shareOrDownloadPdf(blob, `Amy-Surfwing-Mitnahme-Blatt-${date}.pdf`, 'Amy Surfwing – Mitnahme-Blatt');
      setMessage({
        text: `PDF mit ${entries.length === 1 ? 'einem Mitnahme-Blatt' : `${entries.length} Mitnahme-Blättern`} erstellt.${pw ? ' Zum Öffnen wird das Passwort benötigt.' : ''}`,
        tone: 'ok',
      });
    } catch {
      setMessage({ text: 'Die PDF konnte nicht erstellt werden. Bitte noch einmal versuchen.', tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="text-sm font-semibold text-slate-800">📄 Mitnahme-Blatt</div>
        <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
          {scope === 'all'
            ? `Eine Seite pro Profil mit Staffel auf diesem Gerät (${available}): die 24 Wörter, ein QR-Code mit den Wörtern, ein QR-Code mit dem heutigen Spielstand und eine Anleitung für die Eltern. Damit geht es z. B. zu Hause oder auf einem neuen Gerät weiter.`
            : 'Eine Seite mit den 24 Wörtern, einem QR-Code mit den Wörtern, einem QR-Code mit dem heutigen Spielstand und einer Anleitung – zum Umziehen auf ein anderes Gerät.'}
        </p>
      </div>

      <div className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-800 leading-relaxed">
        <strong>Sicher aufbewahren.</strong> Wer die Wörter oder den QR-Code „24 Wörter“ hat, hat Zugriff auf das Profil.
        {scope === 'all' && ' Nur an die Erziehungsberechtigten weitergeben.'}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1">
          Passwort für die PDF <span className="font-normal text-slate-400">(empfohlen, mind. 6 Zeichen; leer = ohne Passwort)</span>
        </label>
        <input
          type="text"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setMessage(null); }}
          autoComplete="off"
          autoCapitalize="none"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[16px] outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
        />
      </div>

      <button
        type="button"
        disabled={busy || available === 0}
        onClick={() => void handleExport()}
        className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {busy ? 'PDF wird erstellt …' : scope === 'all' ? `📄 Mitnahme-Blätter als PDF (${available})` : '📄 Mitnahme-Blatt als PDF'}
      </button>

      {message && (
        <p className={`text-sm ${message.tone === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}>{message.text}</p>
      )}
    </div>
  );
}
