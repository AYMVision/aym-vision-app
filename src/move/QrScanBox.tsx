// src/move/QrScanBox.tsx
// Kamera-Box, die einen QR-Code liest und den Text zurückgibt.

import { useEffect, useRef, useState } from 'react';

type Props = {
  onResult: (text: string) => void;
  onCancel: () => void;
  hint?: string;
};

type ScannerLike = { start: () => Promise<void>; stop: () => void; destroy: () => void };

export default function QrScanBox({ onResult, onCancel, hint }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<ScannerLike | null>(null);
  const doneRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!videoRef.current) return;
      try {
        const QrScanner = (await import('qr-scanner')).default;
        if (cancelled || !videoRef.current) return;
        const scanner = new QrScanner(
          videoRef.current,
          (result: { data: string }) => {
            if (doneRef.current) return;
            doneRef.current = true;
            scanner.stop();
            onResult(result.data);
          },
          { preferredCamera: 'environment', highlightScanRegion: true, highlightCodeOutline: true },
        ) as unknown as ScannerLike;
        scannerRef.current = scanner;
        await scanner.start();
      } catch {
        if (!cancelled) setError('Die Kamera konnte nicht gestartet werden. Bitte Kamerazugriff erlauben oder den Text eingeben.');
      }
    })();
    return () => {
      cancelled = true;
      if (scannerRef.current) {
        scannerRef.current.stop();
        scannerRef.current.destroy();
        scannerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-2">
      <div className="relative w-full overflow-hidden rounded-2xl bg-black aspect-square max-h-[40dvh]">
        <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />
      </div>
      {hint && !error && <p className="text-xs text-slate-500 text-center">{hint}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="button"
        onClick={onCancel}
        className="w-full text-center text-sm font-semibold text-slate-500 hover:text-slate-700"
      >
        Kamera schließen
      </button>
    </div>
  );
}
