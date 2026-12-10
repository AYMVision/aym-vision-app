// src/components/BackupSheetsPanel.tsx
// Verwaltungsbereich (Schulmodus): Sicherungsblätter mit den 24 Wörtern aller
// Profile auf diesem Gerät als PDF erzeugen und teilen.

import { useState } from 'react';
import { loadProfilesIndex } from '../profile/profileIndex';
import { buildBackupSheetsPdf, collectBackupSheetEntries, shareOrDownloadPdf } from '../shop/schoolPdf';

export default function BackupSheetsPanel() {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);

  const profileCount = loadProfilesIndex().length;

  async function handleExport() {
    setMessage(null);
    const pw = password.trim();
    if (pw && pw.length < 6) {
      setMessage({ text: 'Das Passwort muss mindestens 6 Zeichen haben (oder leer lassen).', tone: 'error' });
      return;
    }
    const entries = collectBackupSheetEntries(loadProfilesIndex());
    if (entries.length === 0) {
      setMessage({ text: 'Auf diesem Gerät wurden keine Profile mit Sicherungswörtern gefunden.', tone: 'error' });
      return;
    }
    setBusy(true);
    try {
      const blob = await buildBackupSheetsPdf(entries, pw || undefined);
      const date = new Date().toISOString().slice(0, 10);
      await shareOrDownloadPdf(blob, `Amy-Surfwing-Sicherungsblaetter-${date}.pdf`, 'Amy Surfwing – Sicherungsblätter');
      setMessage({
        text: `PDF mit ${entries.length === 1 ? 'einem Sicherungsblatt' : `${entries.length} Sicherungsblättern`} erstellt.${pw ? ' Zum Öffnen wird das Passwort benötigt.' : ''}`,
        tone: 'ok',
      });
    } catch {
      setMessage({ text: 'Die PDF konnte nicht erstellt werden. Bitte noch einmal versuchen.', tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">Sicherungsblätter (24 Wörter)</h3>
        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
          Eine Seite pro Kinderprofil auf diesem Gerät ({profileCount}) mit den 24 Sicherungswörtern
          und einer Anleitung für die Eltern. Damit lassen sich Zugang und Fortschritt wiederherstellen,
          z. B. nach einem Geräte-Reset oder später zuhause.
        </p>
      </div>

      <div className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-800 leading-relaxed">
        <strong>Bitte sicher aufbewahren.</strong> Wer die Wörter kennt, hat Zugriff auf das Profil.
        Die PDF nur an die Schuladresse oder per AirDrop senden und nur an Erziehungsberechtigte weitergeben.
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
        <p className="mt-1 text-xs text-slate-400">
          Das Passwort bitte getrennt von der PDF aufschreiben. Es ist ein einfacher Schutz gegen versehentliches Öffnen.
        </p>
      </div>

      <button
        type="button"
        disabled={busy || profileCount === 0}
        onClick={() => void handleExport()}
        className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
      >
        {busy ? 'PDF wird erstellt…' : '📄 Sicherungsblätter als PDF'}
      </button>

      {message && (
        <p className={`text-sm ${message.tone === 'ok' ? 'text-teal-700' : 'text-red-600'}`}>{message.text}</p>
      )}
    </section>
  );
}
