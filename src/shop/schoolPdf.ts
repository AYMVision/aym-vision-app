// src/shop/schoolPdf.ts
// PDF-Erzeugung für Schulen: Code-Karten (QR) und Sicherungsblätter.
// jsPDF wird erst beim Klick nachgeladen, damit die App schlank bleibt.

import QRCode from 'qrcode';

const A4_W = 210;
const A4_H = 297;

/** Teilt eine PDF über das Teilen-Menü (iPad: Mail, AirDrop, Dateien) oder lädt sie herunter. */
export async function shareOrDownloadPdf(blob: Blob, filename: string, title: string): Promise<void> {
  const file = new File([blob], filename, { type: 'application/pdf' });
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
  if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title });
      return;
    } catch (e) {
      // Nutzer hat das Teilen-Menü geschlossen → nichts weiter tun
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

// ── Code-Karten ─────────────────────────────────────────────────────────────

const COLS = 3;
const ROWS = 4;
const MARGIN = 10;
const GAP = 4;

/** Erzeugt eine PDF mit einer QR-Karte pro Code (3 × 4 Karten pro A4-Seite). */
export async function buildCodeCardsPdf(codes: string[]): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });

  const cardW = (A4_W - 2 * MARGIN - (COLS - 1) * GAP) / COLS;
  const cardH = (A4_H - 2 * MARGIN - (ROWS - 1) * GAP) / ROWS;
  const qrSize = 30;
  const qrTop = 15;

  const qrImages = await Promise.all(
    codes.map((c) => QRCode.toDataURL(c, { width: 240, margin: 1, errorCorrectionLevel: 'M' })),
  );

  codes.forEach((code, i) => {
    const posOnPage = i % (COLS * ROWS);
    if (i > 0 && posOnPage === 0) doc.addPage();
    const col = posOnPage % COLS;
    const row = Math.floor(posOnPage / COLS);
    const x = MARGIN + col * (cardW + GAP);
    const y = MARGIN + row * (cardH + GAP);
    const cx = x + cardW / 2;

    // Schnittlinie
    doc.setDrawColor(150, 160, 175);
    doc.setLineDashPattern([1.5, 1.5], 0);
    doc.roundedRect(x, y, cardW, cardH, 3, 3, 'S');
    doc.setLineDashPattern([], 0);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Amy Surfwing', cx, y + 8, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text('Zugangscode für ein Kinderprofil', cx, y + 12.5, { align: 'center' });

    doc.addImage(qrImages[i], 'PNG', cx - qrSize / 2, y + qrTop, qrSize, qrSize, undefined, 'FAST');

    // Code ausgeschrieben (in zwei Zeilen, damit er gut lesbar bleibt)
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    const half = code.lastIndexOf('-', Math.ceil(code.length / 2)) + 1 || Math.ceil(code.length / 2);
    const codeY = y + qrTop + qrSize + 4;
    doc.text(code.slice(0, half), cx, codeY, { align: 'center' });
    doc.text(code.slice(half), cx, codeY + 3.3, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    const desc = doc.splitTextToSize(
      'Beim Einrichten des Geräts oder beim Anlegen eines Kinderprofils scannen oder abtippen. Jeder Code gilt einmal.',
      cardW - 8,
    );
    doc.text(desc, cx, codeY + 8, { align: 'center' });
  });

  return doc.output('blob');
}
