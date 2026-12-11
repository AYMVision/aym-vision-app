// src/shop/VoucherCodeEntry.tsx
// Code per Kamera scannen oder abtippen. Meldet einen gültig aussehenden Code
// über onCode(); das Einlösen selbst macht der Aufrufer.

import { useState, useRef, useCallback, useEffect } from 'react';
import { parseVoucherInput, scanFromVideo } from './qrScanner';

type Props = {
  onCode: (voucherId: string) => void;
  busy?: boolean;
  error?: string | null;
  onInputChange?: () => void;
  submitLabel?: string;
};

export default function VoucherCodeEntry({ onCode, busy = false, error, onInputChange, submitLabel = 'Einlösen' }: Props) {
  const [input, setInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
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

  async function startCamera() {
    setLocalError(null);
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
          setInput(result.voucherId);
          onCode(result.voucherId);
        }
      }, 800);
    } catch {
      setLocalError('Kamera nicht verfügbar – bitte den Code unter dem QR-Code abtippen.');
    }
  }

  function submit() {
    const id = parseVoucherInput(input);
    if (!id) {
      setLocalError('Das sieht nicht wie ein gültiger Code aus. Bitte genau abtippen oder den QR-Code scannen.');
      return;
    }
    setLocalError(null);
    onCode(id);
  }

  const shownError = localError ?? error ?? null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl overflow-hidden bg-black aspect-video max-h-[28dvh] w-full relative">
        <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
        {!scanning && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
            <button
              type="button"
              onClick={() => void startCamera()}
              disabled={busy}
              className="px-5 py-3 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 disabled:opacity-50 transition-colors"
            >
              📷 QR-Code scannen
            </button>
          </div>
        )}
        {scanning && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="h-[70%] aspect-square border-4 border-white/70 rounded-2xl" />
          </div>
        )}
      </div>

      <div className="text-center text-xs text-slate-400">oder Code abtippen</div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); setLocalError(null); onInputChange?.(); }}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder="z. B. 3f2a9c1e-7b4d-…"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="flex-1 min-w-0 rounded-xl border border-slate-300 px-3 py-2.5 text-[16px] font-mono focus:outline-none focus:ring-2 focus:ring-teal-300"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!input.trim() || busy}
          className="shrink-0 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-40 transition-colors"
        >
          {busy ? '…' : submitLabel}
        </button>
      </div>

      {shownError && <p className="text-sm text-red-600 text-center">{shownError}</p>}
    </div>
  );
}
