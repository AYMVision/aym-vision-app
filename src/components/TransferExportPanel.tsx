// src/components/TransferExportPanel.tsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { buildTransferPayload, encodeTransferPayload } from '../common/transferLink';
import { isStandalonePwa } from '../common/usePwaContext';

type CopyState = 'idle' | 'copied' | 'error';
type ShareState = 'idle' | 'sharing' | 'done' | 'error';

export default function TransferExportPanel() {
  const [link, setLink] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const standalone = isStandalonePwa();
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [shareState, setShareState] = useState<ShareState>('idle');
  const [showRawLink, setShowRawLink] = useState(false);

  const canShare = typeof navigator.share === 'function';

  function handleGenerate() {
    const payload = buildTransferPayload();
    const encoded = encodeTransferPayload(payload);
    const base = window.location.origin + window.location.pathname;
    const generated = `${base}#/transfer/${encoded}`;
    setLink(generated);
    setCopyState('idle');
    setShareState('idle');
    setShowRawLink(false);
  }

  useEffect(() => {
    if (!link) return;
    QRCode.toDataURL(link, {
      width: 260,
      margin: 2,
      color: { dark: '#1e293b', light: '#ffffff' },
    }).then(setQrDataUrl).catch(() => setQrDataUrl(null));
  }, [link]);

  async function handleCopy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2500);
    } catch {
      setCopyState('error');
    }
  }

  async function handleShare() {
    if (!link) return;
    setShareState('sharing');
    try {
      await navigator.share({
        title: 'Amy Surfwing – Spielstand',
        text: 'Hier ist dein Spielstand-Link:',
        url: link,
      });
      setShareState('done');
      setTimeout(() => setShareState('idle'), 3000);
    } catch {
      setShareState('idle');
    }
  }

  return (
    <div className="space-y-5">
      {/* Erklärung */}
      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed">
        <p>
          Der Spielstand-Link überträgt: abgeschlossene Kapitel &amp; Episoden, aktuelle Stelle,
          Sticker, Abzeichen, Themenpunkte, Münzen, Avatar, Gegenstände und erledigte Challenges.
          Er funktioniert auf <strong>allen Geräten und in der installierten App-Kachel</strong>.
          Er enthält <strong>keine Namen, keine Chatverläufe, keine eigenen Texte oder Antworten
          und keine Nutzungszeiten</strong> — die bleiben aus Datenschutzgründen auf dem Gerät.
        </p>
        <p className="mt-2 font-semibold text-slate-800">
          Der Link ist nicht verschlüsselt. Bitte nur an eigene Geräte senden und nicht öffentlich teilen.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Mit gekaufter Staffel oder eingelöstem Code werden auf dem neuen Gerät außerdem die 24 Wörter gebraucht.
          Vollständige Sicherung inkl. Chats: Sicherungsdatei oder Mitnahme-Blatt im{' '}
          <Link
            to="/adult-settings"
            state={{ openSection: 'move' }}
            className="font-semibold underline underline-offset-2 hover:text-slate-700"
          >
            Verwaltungsbereich → 💾 Spielstand sichern &amp; umziehen
          </Link>
        </p>
      </div>

      {/* Schritt 1: Erstellen */}
      <div>
        <button
          type="button"
          onClick={handleGenerate}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          🔗 Spielstand-Link erstellen
        </button>
      </div>

      {/* Schritt 2: QR-Code + Fallback */}
      {link && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">

          {/* QR-Code — primäre Methode */}
          {qrDataUrl && (
            <div className="flex flex-col items-center gap-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Anderes Gerät: QR-Code scannen
              </div>
              <img
                src={qrDataUrl}
                alt="Transfer QR-Code"
                className="w-48 h-48 rounded-xl border border-slate-200 shadow-sm"
              />
              <p className="text-xs text-slate-500 text-center leading-snug max-w-xs">
                Öffne die Kamera auf dem anderen Gerät und halte sie auf diesen Code.
              </p>
            </div>
          )}

          {/* Trennlinie */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-xs text-slate-400">gleiches Gerät</span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          {/* Teilen / Kopieren — Fallback für gleiches Gerät */}
          <div className="flex flex-wrap gap-2">
            {canShare && (
              <button
                type="button"
                onClick={handleShare}
                disabled={shareState === 'sharing'}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {shareState === 'sharing' ? 'Wird gesendet …' : shareState === 'done' ? '✓ Gesendet' : '📤 Link teilen'}
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className={[
                'rounded-xl border px-4 py-2 text-sm font-semibold transition',
                copyState === 'copied'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : copyState === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100',
              ].join(' ')}
            >
              {copyState === 'copied' ? '✓ Kopiert!' : copyState === 'error' ? 'Fehler' : '📋 Link kopieren'}
            </button>
          </div>

          {/* Rohen Link aufklappbar — letzter Ausweg */}
          <button
            type="button"
            onClick={() => setShowRawLink(v => !v)}
            className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            {showRawLink ? 'Link ausblenden ↑' : 'Link als Text anzeigen ↓'}
          </button>
          {showRawLink && (
            <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
              <p className="break-all text-xs text-slate-600 font-mono leading-relaxed select-all">
                {link}
              </p>
            </div>
          )}
        </div>
      )}

      {/* iOS storage warning */}
      {!standalone && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs text-amber-800 leading-relaxed">
          <p><strong>⚠️ Wichtig für iPhone/iPad:</strong> iOS löscht App-Daten nach ca. 7 Tagen
          ohne Nutzung automatisch. Ohne Sicherung kann der Spielstand dauerhaft verloren gehen.</p>
          <p className="mt-1.5">
            <strong>Spielstand sichern:</strong> Regelmäßig einen neuen Spielstand-Link erstellen (oben).
          </p>
          <p className="mt-1">
            <strong>Gekaufte Staffel oder eingelöster Code:</strong> die 24 Wörter sicher aufbewahren – ohne sie ist
            die Staffel nach dem Löschen nicht wieder herstellbar.
          </p>
        </div>
      )}
    </div>
  );
}
