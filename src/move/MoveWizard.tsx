// src/move/MoveWizard.tsx
// Umzugs-Ablauf „Spielstand übernehmen“ (neues Gerät oder App-Kachel):
//
//   1. Zielprofil: leeres aktives Profil direkt – sonst Profil wählen oder neues Profil
//   2. Gehört zu diesem Profil eine gekaufte Staffel / ein eingelöster Code?
//        ja   → 24 Wörter eintippen oder QR scannen → Staffel kommt vom Server
//        nein → weiter
//   3. Spielstand übernehmen: Spielstand-Link · Sicherungsdatei (nur mit 24 Wörtern) · überspringen
//   4. ggf. Verwaltungspasswort einrichten
//
// Die 24 Wörter sind der einzige Schlüssel. Die Sicherungsdatei enthält sie nicht.

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { loadProfilesIndex, createProfile, deleteProfile, type ProfileMeta } from '../profile/profileIndex';
import { getActiveProfileId, setActiveProfileId } from '../profile/profileStorage';
import {
  decodeTransferPayload,
  buildPreview,
  applyTransferPayload,
  extractTransferData,
  type TransferPayload,
  type TransferPreview,
} from '../common/transferLink';
import { hasParentPasscode, setParentPasscode } from '../settings/parentLock';
import { parseWordsInput, isWordsQr } from './wordsInput';
import { applyWordsToProfile, isProfileEmpty, contentLabel } from './moveActions';
import {
  parseBackupFile,
  openBackupForWords,
  restoreBackupContent,
  profileCountOf,
  profileHasWords,
  type ParsedBackup,
} from './profileBackup';
import QrScanBox from './QrScanBox';
import { isEducationMode } from '../settings/appSettings';

export type MoveWizardVariant = 'profile' | 'admin' | 'pwa';

type Step =
  | 'target'
  | 'newName'
  | 'hasSeason'
  | 'words'
  | 'progressChoice'
  | 'link'
  | 'file'
  | 'moreProfiles'
  | 'password'
  | 'done';

type Props = { variant: MoveWizardVariant; onClose: () => void };

function reloadHome() {
  window.location.hash = '#/';
  window.location.reload();
}

const btnPrimary =
  'w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50';
const btnSecondary =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50';
const choiceBtn =
  'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-slate-400 hover:bg-slate-50';

export default function MoveWizard({ variant, onClose }: Props) {
  const profiles = useMemo(() => loadProfilesIndex(), []);
  const activeId = getActiveProfileId();

  const initial = useMemo(() => {
    if (variant !== 'admin' && activeId && isProfileEmpty(activeId)) {
      return { step: 'hasSeason' as Step, target: activeId };
    }
    return { step: 'target' as Step, target: null as string | null };
  }, [variant, activeId]);

  const [step, setStep] = useState<Step>(initial.step);
  const [targetId, setTargetId] = useState<string | null>(initial.target);
  const [createdInWizard, setCreatedInWizard] = useState(false);
  const [hasWords, setHasWords] = useState(false);
  const [words, setWords] = useState<string | null>(null);
  const [owned, setOwned] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<{ id: string; name: string } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [newName, setNewName] = useState('');
  const [linkPayload, setLinkPayload] = useState<TransferPayload | null>(null);
  const [linkPreview, setLinkPreview] = useState<TransferPreview | null>(null);
  const [backup, setBackup] = useState<ParsedBackup | null>(null);
  const [usedBlocks, setUsedBlocks] = useState<number[]>([]);
  const [summary, setSummary] = useState<string[]>([]);
  const [pass1, setPass1] = useState('');
  const [pass2, setPass2] = useState('');

  const targetName = targetId ? profiles.find((p) => p.id === targetId)?.displayName ?? loadProfilesIndex().find((p) => p.id === targetId)?.displayName : '';
  const targetHasData = targetId ? !createdInWizard && !isProfileEmpty(targetId) : false;

  function go(next: Step) {
    setError(null);
    setScanning(false);
    setTextInput('');
    setStep(next);
  }

  function chooseTarget(p: ProfileMeta) {
    setTargetId(p.id);
    setActiveProfileId(p.id);
    if (profileHasWords(p.id)) {
      setHasWords(true);
      go('progressChoice');
    } else {
      go('hasSeason');
    }
  }

  function confirmNewProfile() {
    const name = newName.trim();
    if (!name) {
      setError('Bitte einen Namen eingeben.');
      return;
    }
    const p = createProfile(name);
    setTargetId(p.id);
    setActiveProfileId(p.id);
    setCreatedInWizard(true);
    go('hasSeason');
  }

  function afterProgress() {
    if (hasWords && !hasParentPasscode()) go('password');
    else go('done');
  }

  // ── 24 Wörter ────────────────────────────────────────────────────────────
  async function submitWords(raw: string) {
    if (!targetId) return;
    const parsed = parseWordsInput(raw);
    if (!parsed) {
      setError('Das sind nicht genau 24 Wörter. Bitte prüfen oder den QR-Code vom Mitnahme-Blatt scannen.');
      return;
    }
    setBusy(true);
    setError(null);
    setDuplicate(null);
    const res = await applyWordsToProfile(parsed, targetId);
    setBusy(false);
    if (res.ok) {
      setWords(parsed);
      setHasWords(true);
      setOwned(res.owned);
      setSummary((s) => [
        ...s,
        res.owned.length > 0
          ? `${[...new Set(res.owned.map(contentLabel))].join(', ')} ist in diesem Profil vorhanden`
          : '24 Wörter übernommen',
        ...(res.certificate ? ['Abschluss-Urkunde Staffel 1 wiederhergestellt'] : []),
      ]);
      // Datei mit mehreren Profilen: gleich den passenden Teil übernehmen
      if (backup) {
        restoreFromBackup(backup, parsed);
        return;
      }
      go('progressChoice');
      return;
    }
    if (res.reason === 'invalid') setError('Diese 24 Wörter sind nicht gültig. Bitte Reihenfolge und Schreibweise prüfen.');
    else if (res.reason === 'duplicate') setDuplicate({ id: res.profileId, name: res.profileName });
    else if (res.reason === 'other-words')
      setError(`Das Profil „${res.profileName}“ hat bereits eigene 24 Wörter. Bitte ein anderes oder ein neues Profil wählen.`);
    else setError('Keine Verbindung zum Server. Bitte Internetverbindung prüfen und noch einmal versuchen.');
  }

  function switchToDuplicate() {
    if (!duplicate) return;
    if (createdInWizard && targetId) deleteProfile(targetId);
    setActiveProfileId(duplicate.id);
    reloadHome();
  }

  // ── Spielstand-Link ──────────────────────────────────────────────────────
  function readLink(raw: string) {
    setScanning(false);
    if (isWordsQr(raw)) {
      setError('Das ist der QR-Code mit den 24 Wörtern. Für den Spielstand bitte den anderen QR-Code scannen.');
      return;
    }
    const res = decodeTransferPayload(extractTransferData(raw));
    if (!res.ok) {
      setError('Das ist kein gültiger Spielstand-Link. Bitte den ganzen Link einfügen oder den QR-Code scannen.');
      return;
    }
    setError(null);
    setLinkPayload(res.payload);
    setLinkPreview(buildPreview(res.payload));
  }

  function applyLink() {
    if (!linkPayload || !targetId) return;
    setActiveProfileId(targetId);
    applyTransferPayload(linkPayload);
    setSummary((s) => [...s, 'Spielstand aus dem Link übernommen']);
    afterProgress();
  }

  // ── Sicherungsdatei ──────────────────────────────────────────────────────
  function restoreFromBackup(b: ParsedBackup, mnemonic: string) {
    if (!targetId) return;
    const opened = openBackupForWords(b, mnemonic, usedBlocks);
    if (!opened.ok) {
      setError(opened.error);
      setStep('file');
      return;
    }
    restoreBackupContent(opened.content, targetId, { takeName: createdInWizard });
    const used = [...usedBlocks, opened.blockIndex];
    setUsedBlocks(used);
    const name = opened.content.meta?.displayName;
    setSummary((s) => [...s, `Sicherungsdatei übernommen${name ? ` (${name})` : ''}`]);
    if (b.kind === 'v3' && used.length < profileCountOf(b)) go('moreProfiles');
    else afterProgress();
  }

  async function onFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !words) return;
    const parsed = parseBackupFile(await file.text());
    if ('error' in parsed) {
      setError(parsed.error);
      return;
    }
    setBackup(parsed);
    restoreFromBackup(parsed, words);
  }

  function nextProfileFromFile() {
    const p = createProfile('Profil');
    setTargetId(p.id);
    setActiveProfileId(p.id);
    setCreatedInWizard(true);
    setWords(null);
    setOwned(null);
    go('words');
  }

  // ── Passwort ─────────────────────────────────────────────────────────────
  async function savePassword() {
    if (pass1 !== pass2) {
      setError('Die Passwörter stimmen nicht überein.');
      return;
    }
    const ok = await setParentPasscode(pass1);
    if (!ok) {
      setError('Das Passwort ist zu kurz oder zu einfach.');
      return;
    }
    go('done');
  }

  function cancel() {
    // Ein in diesem Ablauf angelegtes, noch leeres Profil wieder entfernen
    if (createdInWizard && targetId && step !== 'done' && isProfileEmpty(targetId) && !hasWords) {
      deleteProfile(targetId);
      if (activeId) setActiveProfileId(activeId);
    }
    if (step !== 'target' && step !== 'hasSeason' && step !== 'newName') {
      reloadHome();
      return;
    }
    // Noch nichts übernommen → vorheriges Profil wieder aktiv
    if (activeId && getActiveProfileId() !== activeId && loadProfilesIndex().some((p) => p.id === activeId)) {
      setActiveProfileId(activeId);
    }
    onClose();
  }

  // ── Darstellung ──────────────────────────────────────────────────────────
  const selectable = variant === 'admin' ? profiles : profiles.filter((p) => p.id === activeId);

  let body: React.ReactNode = null;

  // Schulgeräte: nur im Verwaltungsbereich (Lehrkraft)
  const blockedForSchool = isEducationMode() && variant !== 'admin';

  if (blockedForSchool) {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Spielstand übernehmen</h2>
        <p className="text-sm text-slate-600">
          Auf Schulgeräten übernimmt die Lehrkraft Spielstände im Verwaltungsbereich unter
          „💾 Spielstand sichern &amp; umziehen“.
        </p>
        <button type="button" className={btnPrimary} onClick={onClose}>OK</button>
      </>
    );
  } else if (step === 'target') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">In welches Profil?</h2>
        <p className="text-sm text-slate-600">Wähle das Profil, in das der Spielstand übernommen werden soll.</p>
        <div className="space-y-2">
          {selectable.map((p) => {
            const empty = isProfileEmpty(p.id);
            return (
              <button key={p.id} type="button" className={choiceBtn} onClick={() => chooseTarget(p)}>
                <div className="font-semibold text-slate-900">{p.displayName || 'ohne Namen'}</div>
                <div className="text-xs text-slate-500">
                  {empty ? 'noch leer' : 'hat schon einen Spielstand – wird ersetzt'}
                  {profileHasWords(p.id) ? ' · Staffel vorhanden' : ''}
                </div>
              </button>
            );
          })}
          <button type="button" className={choiceBtn} onClick={() => go('newName')}>
            <div className="font-semibold text-slate-900">+ Neues Profil</div>
            <div className="text-xs text-slate-500">Empfohlen, wenn hier schon jemand spielt</div>
          </button>
        </div>
      </>
    );
  } else if (step === 'newName') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Neues Profil</h2>
        <label className="block text-sm text-slate-600">Name des Kindes (nur auf diesem Gerät gespeichert)</label>
        <input
          value={newName}
          onChange={(e) => { setNewName(e.target.value); setError(null); }}
          maxLength={30}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[16px] outline-none focus:border-slate-500"
        />
        <button type="button" className={btnPrimary} onClick={confirmNewProfile}>Weiter →</button>
        <button type="button" className={btnSecondary} onClick={() => go('target')}>Zurück</button>
      </>
    );
  } else if (step === 'hasSeason') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Spielstand übernehmen</h2>
        {targetName && <p className="text-xs text-slate-500">Profil: {targetName}</p>}
        <p className="text-sm text-slate-700 font-semibold">
          Gehört zu diesem Profil eine gekaufte Staffel oder ein eingelöster Code?
        </p>
        <button type="button" className={choiceBtn} onClick={() => go('words')}>
          <div className="font-semibold text-slate-900">Ja</div>
          <div className="text-xs text-slate-500">Weiter mit den 24 Sicherungswörtern (eintippen oder QR-Code vom Mitnahme-Blatt scannen)</div>
        </button>
        <button type="button" className={choiceBtn} onClick={() => { setHasWords(false); go('progressChoice'); }}>
          <div className="font-semibold text-slate-900">Nein</div>
          <div className="text-xs text-slate-500">Bisher nur kostenlos gespielt</div>
        </button>
      </>
    );
  } else if (step === 'words') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">24 Sicherungswörter</h2>
        {targetName && <p className="text-xs text-slate-500">Profil: {targetName}</p>}
        <p className="text-sm text-slate-600">
          Die 24 Wörter sind der Schlüssel zur gekauften Staffel bzw. zum eingelösten Code.
          Eintippen oder den QR-Code vom Mitnahme-Blatt scannen.
        </p>
        {scanning ? (
          <QrScanBox
            hint="QR-Code „24 Wörter“ vom Mitnahme-Blatt in die Kamera halten"
            onCancel={() => setScanning(false)}
            onResult={(text) => { setScanning(false); void submitWords(text); }}
          />
        ) : (
          <>
            <button type="button" className={btnSecondary} onClick={() => { setError(null); setScanning(true); }} disabled={busy}>
              📷 QR-Code scannen
            </button>
            <textarea
              value={textInput}
              onChange={(e) => { setTextInput(e.target.value); setError(null); setDuplicate(null); }}
              rows={4}
              placeholder="wort1 wort2 wort3 …"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-[16px] font-mono outline-none focus:border-slate-500 resize-none"
            />
            <button type="button" className={btnPrimary} disabled={busy || !textInput.trim()} onClick={() => void submitWords(textInput)}>
              {busy ? 'Wird geprüft …' : 'Weiter →'}
            </button>
          </>
        )}
        {duplicate && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 space-y-2">
            <p>Diese 24 Wörter gehören schon zum Profil „{duplicate.name}“ auf diesem Gerät.</p>
            <button type="button" className={btnPrimary} onClick={switchToDuplicate}>
              Zu „{duplicate.name}“ wechseln
            </button>
          </div>
        )}
        <p className="text-[11px] text-slate-400">Die Wörter sind englisch – das ist normal.</p>
      </>
    );
  } else if (step === 'progressChoice') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Schon gespielt?</h2>
        {owned && owned.length > 0 && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            ✓ {[...new Set(owned.map(contentLabel))].join(', ')} ist in diesem Profil vorhanden.
          </div>
        )}
        {owned && owned.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Zu diesen Wörtern wurde gerade keine Staffel gefunden. Falls das nicht stimmt, schreib uns an hello@amysurfwing.de.
          </div>
        )}
        <p className="text-sm text-slate-600">Wenn auf dem alten Gerät schon gespielt wurde, kannst du den Spielstand übernehmen:</p>
        <button type="button" className={choiceBtn} onClick={() => { setLinkPayload(null); setLinkPreview(null); go('link'); }}>
          <div className="font-semibold text-slate-900">🔗 Spielstand-Link</div>
          <div className="text-xs text-slate-500">Schnell: Kapitel, Sticker, Münzen und Avatar. Ohne Chats und eigene Texte.</div>
        </button>
        {hasWords && words && (
          <button type="button" className={choiceBtn} onClick={() => go('file')}>
            <div className="font-semibold text-slate-900">📁 Sicherungsdatei</div>
            <div className="text-xs text-slate-500">Vollständig: auch Chats und Tagebuch. Wird mit den 24 Wörtern geöffnet.</div>
          </button>
        )}
        <button type="button" className={choiceBtn} onClick={afterProgress}>
          <div className="font-semibold text-slate-900">Überspringen</div>
          <div className="text-xs text-slate-500">Noch nicht gespielt oder später nachholen</div>
        </button>
      </>
    );
  } else if (step === 'link') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Spielstand-Link</h2>
        {!linkPreview && (scanning ? (
          <QrScanBox
            hint="QR-Code „Spielstand“ in die Kamera halten"
            onCancel={() => setScanning(false)}
            onResult={readLink}
          />
        ) : (
          <>
            <p className="text-sm text-slate-600">QR-Code scannen oder den Link einfügen.</p>
            <button type="button" className={btnSecondary} onClick={() => { setError(null); setScanning(true); }}>📷 QR-Code scannen</button>
            <textarea
              value={textInput}
              onChange={(e) => { setTextInput(e.target.value); setError(null); }}
              rows={3}
              placeholder="https://amysurfwing.de/#/transfer/…"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-[16px] font-mono outline-none focus:border-slate-500 resize-none"
            />
            <button type="button" className={btnPrimary} disabled={!textInput.trim()} onClick={() => readLink(textInput)}>Link prüfen</button>
          </>
        ))}
        {linkPreview && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 space-y-1">
              <div className="font-semibold">Spielstand vom {new Date(linkPreview.exportedAt).toLocaleDateString('de-DE', { timeZone: 'UTC' })}</div>
              <div>Kapitel: {linkPreview.chaptersCompleted} · Episoden: {linkPreview.episodesCompleted}</div>
              <div>Sticker: {linkPreview.stickersEarned} · Münzen: {linkPreview.coins}</div>
            </div>
            {targetHasData && (
              <p className="text-xs text-amber-800 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
                Der bisherige Spielstand von „{targetName}“ wird dabei ersetzt.
              </p>
            )}
            <button type="button" className={btnPrimary} onClick={applyLink}>Spielstand übernehmen</button>
            <button type="button" className={btnSecondary} onClick={() => { setLinkPayload(null); setLinkPreview(null); }}>Anderen Link</button>
          </div>
        )}
      </>
    );
  } else if (step === 'file') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Sicherungsdatei</h2>
        <p className="text-sm text-slate-600">
          Wähle die Sicherungsdatei (Amy-Surfwing-Sicherung-….json). Sie wird mit den eben eingegebenen 24 Wörtern geöffnet.
        </p>
        {targetHasData && (
          <p className="text-xs text-amber-800 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
            Der bisherige Spielstand von „{targetName}“ wird dabei ersetzt.
          </p>
        )}
        <label className="block w-full cursor-pointer rounded-xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800">
          Datei auswählen …
          <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void onFileChosen(e)} />
        </label>
        <button type="button" className={btnSecondary} onClick={() => go('progressChoice')}>Zurück</button>
      </>
    );
  } else if (step === 'moreProfiles' && backup) {
    const rest = profileCountOf(backup) - usedBlocks.length;
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Weitere Profile in der Datei</h2>
        <p className="text-sm text-slate-600">
          Die Sicherungsdatei enthält noch {rest === 1 ? 'ein weiteres Profil' : `${rest} weitere Profile`}.
          Für jedes Profil werden seine eigenen 24 Wörter gebraucht.
        </p>
        <button type="button" className={btnPrimary} onClick={nextProfileFromFile}>Nächstes Profil übernehmen →</button>
        <button type="button" className={btnSecondary} onClick={afterProgress}>Fertig</button>
      </>
    );
  } else if (step === 'password') {
    body = (
      <>
        <h2 className="text-lg font-bold text-slate-900">Verwaltungspasswort einrichten</h2>
        <p className="text-sm text-slate-600">Damit nur Erwachsene den Verwaltungsbereich auf diesem Gerät öffnen können.</p>
        <input type="password" value={pass1} onChange={(e) => { setPass1(e.target.value); setError(null); }} placeholder="Neues Passwort …"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[16px] outline-none focus:border-slate-500" />
        <input type="password" value={pass2} onChange={(e) => { setPass2(e.target.value); setError(null); }} placeholder="Passwort bestätigen …"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[16px] outline-none focus:border-slate-500" />
        <button type="button" className={btnPrimary} disabled={!pass1 || !pass2} onClick={() => void savePassword()}>Speichern →</button>
      </>
    );
  } else if (step === 'done') {
    body = (
      <>
        <div className="text-center text-4xl">✅</div>
        <h2 className="text-center text-lg font-bold text-slate-900">Fertig!</h2>
        <ul className="space-y-1 text-sm text-slate-700">
          {(summary.length ? summary : ['Profil ist bereit']).map((s, i) => <li key={i}>✓ {s}</li>)}
        </ul>
        <button type="button" className={btnPrimary} onClick={reloadHome}>Los geht’s →</button>
      </>
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-black/60 px-0 sm:px-4">
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-2xl bg-white p-6 pb-[calc(2rem+env(safe-area-inset-bottom))] shadow-xl space-y-4">
        {body}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {step !== 'done' && !blockedForSchool && (
          <button type="button" onClick={cancel} className="w-full text-center text-sm text-slate-500 hover:text-slate-700">
            Abbrechen
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
