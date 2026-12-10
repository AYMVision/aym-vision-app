import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { aymFetch } from '../identity/handshake';
import { isParentUnlocked, hasParentPasscode, verifyParentPasscode, setParentPasscode, setParentUnlockedForMinutes } from '../settings/parentLock';
import { canOpenTestSettings } from '../settings/testAccess';
import { getAdminVerified } from '../settings/adminCheck';
import { isIndividualSchoolCodes } from '../settings/schoolVoucherMode';
import QRCode from 'qrcode';

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

// Öffnet eine Druckseite mit einer QR-Karte pro Code (zum Ausschneiden).
async function printQrCards(codes: { id: string }[], note: string): Promise<string | null> {
  const win = window.open('', '_blank');
  if (!win) return 'Das Druckfenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.';
  win.document.write('<p style="font-family:sans-serif">QR-Karten werden erstellt…</p>');
  try {
    const qrs = await Promise.all(
      codes.map((c) => QRCode.toDataURL(c.id, { width: 360, margin: 1, errorCorrectionLevel: 'M' })),
    );
    const title = note.trim() ? escapeHtml(note.trim()) : '';
    const cards = codes.map((c, i) => `
      <div class="card">
        <div class="brand">Amy Surfwing</div>
        <div class="sub">Dein Zugangscode</div>
        <img src="${qrs[i]}" alt="QR-Code" />
        <div class="code">${escapeHtml(c.id)}</div>
        ${title ? `<div class="note">${title}</div>` : ''}
        <div class="name">Name: ______________________</div>
      </div>`).join('');
    win.document.open();
    win.document.write(`<!doctype html><html lang="de"><head><meta charset="utf-8">
      <title>Code-Karten${title ? ' – ' + title : ''}</title>
      <style>
        * { box-sizing: border-box; }
        body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; margin: 12mm; color: #0f172a; }
        .hint { font-size: 13px; color: #475569; margin-bottom: 10mm; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; }
        .card { border: 1px dashed #94a3b8; border-radius: 4mm; padding: 5mm; text-align: center; break-inside: avoid; page-break-inside: avoid; }
        .brand { font-weight: 800; font-size: 15px; }
        .sub { font-size: 11px; color: #475569; margin-bottom: 2mm; }
        img { width: 38mm; height: 38mm; image-rendering: pixelated; }
        .code { font-family: ui-monospace, Menlo, monospace; font-size: 8.5px; word-break: break-all; margin-top: 1mm; }
        .note { font-size: 10px; color: #475569; margin-top: 1.5mm; }
        .name { font-size: 11px; margin-top: 3mm; text-align: left; }
        @media print { .hint { display: none; } body { margin: 8mm; } }
      </style></head><body>
      <div class="hint">${codes.length} Karten. Drucken mit <strong>Strg/Cmd + P</strong>, dann entlang der gestrichelten Linien ausschneiden. Jede Karte gilt für genau ein Kind.</div>
      <div class="grid">${cards}</div>
      </body></html>`);
    win.document.close();
    return null;
  } catch {
    win.close();
    return 'QR-Karten konnten nicht erstellt werden.';
  }
}

const CONTENT_OPTIONS = [
  { id: 's1', label: 'Staffel 1 (s1) — Einzelkauf, alle 5 Episoden' },
  { id: 's1-educator', label: 'Sammelkontingent (Schule) — pro Kind eine Lizenz, kein Tagesgate' },
  { id: 's1-full', label: 'Staffel 1 — Voll-Zugang (kein Tagesgate, Bonus frei, bis 31.10.2026)' },
];

type Voucher = { id: string; contentId: string; note?: string; maxUses?: number };
type ActiveVoucher = { id: string; contentId: string; createdAt: string; note?: string; maxUses?: number; usedCount?: number };
type RedeemedVoucher = { id: string; contentId: string; redeemedAt: string; note?: string };

export default function VoucherAdmin() {
  const [passcode, setPasscode] = useState('');
  const [passcodeRepeat, setPasscodeRepeat] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [unlockBusy, setUnlockBusy] = useState(false);
  const [, forceRender] = useState(0);

  const [contentId, setContentId] = useState('s1');
  const [count, setCount] = useState(5);
  const [note, setNote] = useState('');
  const [maxUses, setMaxUses] = useState(1);
  const [busy, setBusy] = useState(false);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const [listBusy, setListBusy] = useState(false);
  const [listError, setListError] = useState('');
  const [activeVouchers, setActiveVouchers] = useState<ActiveVoucher[] | null>(null);
  const [redeemedVouchers, setRedeemedVouchers] = useState<RedeemedVoucher[] | null>(null);

  async function handleUnlock() {
    setPasscodeError('');
    setUnlockBusy(true);
    try {
      const needsSetup = !hasParentPasscode();
      if (needsSetup) {
        if (passcode.length < 6) {
          setPasscodeError('Mindestens 6 Zeichen.');
          return;
        }
        if (passcode !== passcodeRepeat) {
          setPasscodeError('Passcodes stimmen nicht überein.');
          return;
        }
        setParentPasscode(passcode);
        setParentUnlockedForMinutes(60);
        forceRender((v) => v + 1);
      } else {
        const ok = verifyParentPasscode(passcode);
        if (!ok) {
          setPasscodeError('Falscher Passcode.');
          return;
        }
        setParentUnlockedForMinutes(60);
        forceRender((v) => v + 1);
      }
      setPasscode('');
      setPasscodeRepeat('');
    } finally {
      setUnlockBusy(false);
    }
  }

  async function handleCreate() {
    setError('');
    setVouchers([]);
    setBusy(true);
    try {
      const effectiveMaxUses = isIndividualSchoolCodes() ? 1 : maxUses;
      const body = JSON.stringify({ contentId, count, note: note.trim() || null, ...(effectiveMaxUses > 1 ? { maxUses: effectiveMaxUses } : {}) });
      const res = await aymFetch('/api/v1/extension/aym-vision/voucher/create', {
        method: 'POST',
        body,
      });
      if (res.status === 403) {
        setError('Dieses Gerät ist nicht autorisiert (kein Master-Key).');
        return;
      }
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        setError(`Fehler ${res.status}: ${text || 'Unbekannter Fehler'}`);
        return;
      }
      const data = await res.json() as { vouchers: Voucher[] };
      setVouchers(data.vouchers ?? []);
    } catch (e) {
      setError('Netzwerkfehler — läuft der Backend?');
    } finally {
      setBusy(false);
    }
  }

  function copyCode(id: string) {
    navigator.clipboard.writeText(id).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    }).catch(() => {});
  }

  function copyAll() {
    const text = vouchers.map((v) => v.id).join('\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied('all');
      setTimeout(() => setCopied(null), 2000);
    }).catch(() => {});
  }

  async function loadList() {
    setListError('');
    setListBusy(true);
    try {
      const res = await aymFetch('/api/v1/extension/aym-vision/voucher/list');
      if (res.status === 403) { setListError('Dieses Gerät ist nicht autorisiert.'); return; }
      if (!res.ok) { setListError(`Fehler ${res.status}`); return; }
      const data = await res.json() as { active: ActiveVoucher[]; redeemed: RedeemedVoucher[] };
      setActiveVouchers(data.active ?? []);
      setRedeemedVouchers(data.redeemed ?? []);
    } catch {
      setListError('Netzwerkfehler');
    } finally {
      setListBusy(false);
    }
  }

  function formatDate(iso: string): string {
    try { return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
    catch { return iso; }
  }

  if (!isParentUnlocked() && !canOpenTestSettings() && !getAdminVerified()) {
    const needsSetup = !hasParentPasscode();
    return (
      <Layout backPath="/adult-settings" hideFooter>
        <div className="mx-auto max-w-xl px-4 py-10">
          <h1 className="text-xl font-bold text-slate-900">
            {needsSetup ? 'Verwaltungsbereich einrichten' : 'Verwaltungsbereich'}
          </h1>
          <p className="mt-2 text-slate-600">
            {needsSetup
              ? 'Lege einen Passcode fest, um fortzufahren.'
              : 'Gib den Passcode ein, um fortzufahren.'}
          </p>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div>
              <label className="text-xs text-slate-500">Passcode</label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') void handleUnlock(); }}
                placeholder="mind. 6 Zeichen"
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </div>
            {needsSetup && (
              <div>
                <label className="text-xs text-slate-500">Passcode wiederholen</label>
                <input
                  type="password"
                  value={passcodeRepeat}
                  onChange={(e) => setPasscodeRepeat(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') void handleUnlock(); }}
                  placeholder="nochmal eingeben"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>
            )}
            {passcodeError && (
              <p className="text-sm text-red-600">{passcodeError}</p>
            )}
            <button
              type="button"
              disabled={unlockBusy}
              onClick={() => void handleUnlock()}
              className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
            >
              {needsSetup ? 'Passcode festlegen' : 'Entsperren'}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout backPath="/adult-settings" hideFooter>
      <div className="mx-auto max-w-xl px-4 py-10 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Gutschein-Codes erstellen</h1>
          <p className="mt-1 text-sm text-slate-500">
            Codes werden serverseitig gespeichert und können einmalig eingelöst werden.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Inhalt</label>
            <select
              value={contentId}
              onChange={(e) => setContentId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 bg-white"
            >
              {CONTENT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Anzahl <span className="font-normal text-slate-400">(1–50)</span>
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value))))}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {isIndividualSchoolCodes() ? (
            <div className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-800 leading-relaxed">
              <strong>Schulen: ein Code pro Kind.</strong> Anzahl = Zahl der Kinder plus 2–3 Reserve.
              Danach „Als QR-Karten drucken“ und die Karten der Lehrkraft geben.
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Sammelkontingent <span className="font-normal text-slate-400">(Einlösungen pro Code — 1 = Einzelcode)</span>
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={maxUses}
                onChange={(e) => setMaxUses(Math.max(1, Math.min(500, Number(e.target.value))))}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Notiz <span className="font-normal text-slate-400">(optional — wofür sind diese Codes?)</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="z.B. Pilotschule Muster, Testerin Anna …"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleCreate()}
            className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
          >
            {busy ? 'Wird erstellt…' : `${count} Code${count !== 1 ? 's' : ''} erstellen`}
          </button>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        {vouchers.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-700">
                  {vouchers.length} Code{vouchers.length !== 1 ? 's' : ''} für {contentId}
                </h2>
                {vouchers[0]?.note && (
                  <p className="text-xs text-slate-400 italic mt-0.5">{vouchers[0].note}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    const err = await printQrCards(vouchers, vouchers[0]?.note ?? note);
                    if (err) setError(err);
                  }}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                >
                  🖨️ Als QR-Karten drucken
                </button>
                <button
                  type="button"
                  onClick={copyAll}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                >
                  {copied === 'all' ? 'Kopiert ✓' : 'Alle kopieren'}
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {vouchers.map((v) => (
                <div key={v.id} className="flex items-center justify-between py-2">
                  <span className="font-mono text-xs text-slate-700 break-all pr-3">{v.id}</span>
                  <button
                    type="button"
                    onClick={() => copyCode(v.id)}
                    className="shrink-0 text-xs font-semibold text-teal-600 hover:text-teal-800"
                  >
                    {copied === v.id ? '✓' : 'Kopieren'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Übersicht */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Übersicht aller Codes</h2>
            <button
              type="button"
              disabled={listBusy}
              onClick={() => void loadList()}
              className="text-xs font-semibold text-teal-700 hover:text-teal-900 disabled:opacity-50"
            >
              {listBusy ? 'Wird geladen…' : activeVouchers !== null ? 'Aktualisieren' : 'Laden'}
            </button>
          </div>

          {listError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {listError}
            </div>
          )}

          {activeVouchers !== null && (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Aktiv — {activeVouchers.length} Code{activeVouchers.length !== 1 ? 's' : ''}
                </div>
                {activeVouchers.length === 0 ? (
                  <p className="text-xs text-slate-400">Keine aktiven Codes.</p>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 overflow-hidden">
                    <div className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto_auto] gap-3 px-3 py-1.5 bg-slate-50 text-xs font-semibold text-slate-500">
                      <span>UUID</span><span>Wofür</span><span>Lizenzen</span><span>Staffel</span><span>Erstellt</span><span /><span />
                    </div>
                    {activeVouchers.map((v) => (
                      <div key={v.id} className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto_auto] gap-3 px-3 py-2 items-center">
                        <span className="font-mono text-xs text-slate-700 break-all">{v.id}</span>
                        <span className="text-xs text-slate-500 italic">{v.note || '—'}</span>
                        <span className="text-xs font-mono text-teal-700 whitespace-nowrap">
                          {(v.maxUses ?? 1) > 1 ? `${v.usedCount ?? 0}/${v.maxUses}` : '1×'}
                        </span>
                        <span className="text-xs text-slate-600 whitespace-nowrap">{v.contentId}</span>
                        <span className="text-xs text-slate-400 whitespace-nowrap">{formatDate(v.createdAt)}</span>
                        <button
                          type="button"
                          onClick={() => copyCode(v.id)}
                          className="shrink-0 text-xs font-semibold text-teal-600 hover:text-teal-800"
                        >
                          {copied === v.id ? '✓' : 'Kopieren'}
                        </button>
                        <button
                          type="button"
                          title="Als QR-Karte drucken"
                          onClick={async () => {
                            const err = await printQrCards([v], v.note ?? '');
                            if (err) setListError(err);
                          }}
                          className="shrink-0 text-xs font-semibold text-teal-600 hover:text-teal-800"
                        >
                          🖨️
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Eingelöst — {redeemedVouchers?.length ?? 0} Code{(redeemedVouchers?.length ?? 0) !== 1 ? 's' : ''}
                </div>
                {(redeemedVouchers?.length ?? 0) === 0 ? (
                  <p className="text-xs text-slate-400">Noch keine eingelösten Codes.</p>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 overflow-hidden">
                    <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-3 px-3 py-1.5 bg-slate-50 text-xs font-semibold text-slate-500">
                      <span>UUID</span><span>Wofür</span><span>Staffel</span><span>Eingelöst am</span>
                    </div>
                    {redeemedVouchers!.map((v) => (
                      <div key={v.id} className="grid grid-cols-[1fr_1fr_auto_auto] gap-3 px-3 py-2 items-center">
                        <span className="font-mono text-xs text-slate-400 break-all">{v.id}</span>
                        <span className="text-xs text-slate-500 italic">{v.note || '—'}</span>
                        <span className="text-xs text-slate-500 whitespace-nowrap">{v.contentId}</span>
                        <span className="text-xs text-slate-400 whitespace-nowrap">{formatDate(v.redeemedAt)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/adult-settings"
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            ← Zurück zu Einstellungen
          </Link>
        </div>
      </div>
    </Layout>
  );
}
