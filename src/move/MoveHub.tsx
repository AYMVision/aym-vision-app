// src/move/MoveHub.tsx
// „💾 Spielstand sichern & umziehen“ – überall dieselbe Stelle:
//   Sichern:     Spielstand-Link · Sicherungsdatei · Mitnahme-Blatt
//   Übernehmen:  Umzugs-Ablauf (neues Gerät / App-Kachel)
//
// variant 'profile' → Profilseite (Familie): Link + Übernehmen, Hinweis auf den Verwaltungsbereich
// variant 'admin'   → Verwaltungsbereich: zusätzlich Sicherungsdatei und Mitnahme-Blatt

import { useState } from 'react';
import { Link } from 'react-router-dom';
import TransferExportPanel from '../components/TransferExportPanel';
import BackupSheetsPanel from '../components/BackupSheetsPanel';
import MoveWizard from './MoveWizard';
import { getLastTransferExportTime } from '../common/transferLink';
import { getActiveProfileId } from '../profile/profileStorage';
import { downloadProfileBackup, listBackupProfiles, profileHasWords } from './profileBackup';
import { isEducationMode } from '../settings/appSettings';

export const MOVE_HUB_TITLE = '💾 Spielstand sichern & umziehen';

function lastSavedText(): string {
  const ts = getLastTransferExportTime();
  if (!ts) return 'Noch nicht gesichert';
  const days = Math.floor((Date.now() - ts) / 86_400_000);
  if (days <= 0) return 'Zuletzt gesichert: heute';
  if (days === 1) return 'Zuletzt gesichert: gestern';
  return `Zuletzt gesichert: vor ${days} Tagen`;
}

export default function MoveHub({ variant }: { variant: 'profile' | 'admin' }) {
  const [wizardOpen, setWizardOpen] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [fileMsg, setFileMsg] = useState<string | null>(null);

  const activeId = getActiveProfileId();
  const activeHasWords = activeId ? profileHasWords(activeId) : false;
  const withWords = listBackupProfiles();
  const eduMode = isEducationMode();

  async function saveFile(ids: string[]) {
    setFileMsg(null);
    const n = await downloadProfileBackup(ids);
    setFileMsg(
      n === 0
        ? 'Keine Profile mit 24 Wörtern gefunden.'
        : `Sicherungsdatei mit ${n === 1 ? 'einem Profil' : `${n} Profilen`} erstellt. Zum Öffnen werden die 24 Wörter des jeweiligen Profils gebraucht.`,
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-slate-500">{lastSavedText()}</p>

      {/* ── Sichern ── */}
      <div className="space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sichern (altes Gerät)</div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <button type="button" onClick={() => setShowLink((v) => !v)} className="flex w-full items-center justify-between text-left">
            <div>
              <div className="text-sm font-semibold text-slate-800">🔗 Spielstand-Link</div>
              <div className="text-xs text-slate-500">Fortschritt, Sticker, Münzen, Avatar – ohne Chats und eigene Texte</div>
            </div>
            <span className="text-slate-400">{showLink ? '▴' : '▾'}</span>
          </button>
          {showLink && (
            <div className="mt-4">
              <TransferExportPanel />
            </div>
          )}
        </div>

        {variant === 'admin' && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div>
              <div className="text-sm font-semibold text-slate-800">📁 Sicherungsdatei</div>
              <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                Vollständig, auch Chats und Tagebuch. Jedes Profil wird mit seinen eigenen 24 Wörtern verschlüsselt –
                die Wörter selbst stehen nicht in der Datei. Nur für Profile mit gekaufter Staffel oder eingelöstem Code.
              </p>
            </div>
            {withWords.length === 0 ? (
              <p className="text-xs text-slate-500">Auf diesem Gerät gibt es noch kein Profil mit 24 Wörtern.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {activeHasWords && activeId && (
                  <button
                    type="button"
                    onClick={() => void saveFile([activeId])}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    Dieses Profil sichern
                  </button>
                )}
                {withWords.length > 1 && (
                  <button
                    type="button"
                    onClick={() => void saveFile(withWords.map((p) => p.id))}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    Alle Profile mit Staffel sichern ({withWords.length})
                  </button>
                )}
              </div>
            )}
            {fileMsg && <p className="text-xs text-emerald-700">{fileMsg}</p>}
            <p className="text-[11px] text-slate-400">
              Sicherungsdatei und 24 Wörter bitte nicht am selben Ort aufbewahren.
            </p>
          </div>
        )}

        {variant === 'admin' && withWords.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <BackupSheetsPanel scope={eduMode || withWords.length > 1 ? 'all' : 'active'} />
          </div>
        )}

        {variant === 'profile' && activeHasWords && (
          <p className="text-xs text-slate-500 leading-relaxed">
            Sicherungsdatei und Mitnahme-Blatt gibt es im{' '}
            <Link to="/adult-settings" state={{ openSection: 'move' }} className="font-semibold underline underline-offset-2">
              Verwaltungsbereich → {MOVE_HUB_TITLE}
            </Link>
            .
          </p>
        )}
      </div>

      {/* ── Übernehmen ── */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Übernehmen (neues Gerät oder App)</div>
        <button
          type="button"
          onClick={() => setWizardOpen(true)}
          className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Spielstand auf dieses Gerät übernehmen →
        </button>
        <p className="text-xs text-slate-500 leading-relaxed">
          Mit gekaufter Staffel oder eingelöstem Code: zuerst die 24 Wörter, danach Spielstand-Link oder Sicherungsdatei.
          Sonst reicht der Spielstand-Link.
        </p>
      </div>

      {wizardOpen && <MoveWizard variant={variant} onClose={() => setWizardOpen(false)} />}
    </div>
  );
}
