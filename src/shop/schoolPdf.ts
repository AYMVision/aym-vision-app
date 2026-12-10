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

// ── Sicherungsblätter (24 Wörter pro Profil) ────────────────────────────────

export type BackupSheetEntry = { profileName: string; words: string[] };

/**
 * Eine A4-Seite pro Profil mit den 24 Sicherungswörtern und einer Anleitung
 * für die Eltern. Optional mit Passwort (einfacher PDF-Schutz).
 */
export async function buildBackupSheetsPdf(entries: BackupSheetEntry[], password?: string): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const pw = password?.trim();
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    compress: true,
    ...(pw ? { encryption: { userPassword: pw, ownerPassword: pw, userPermissions: ['print' as const] } } : {}),
  });

  const left = 20;
  const width = A4_W - 2 * left;
  const today = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  entries.forEach((entry, idx) => {
    if (idx > 0) doc.addPage();
    let y = 24;

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Amy Surfwing – Sicherungsblatt', left, y);

    y += 9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text(`Profil: ${entry.profileName || 'ohne Namen'}`, left, y);
    doc.text(`Erstellt am ${today}`, A4_W - left, y, { align: 'right' });

    // Wörter-Kasten
    y += 8;
    const boxTop = y;
    const rows = 8;
    const cols = 3;
    const rowH = 9;
    const boxH = rows * rowH + 8;
    doc.setDrawColor(148, 163, 184);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(left, boxTop, width, boxH, 3, 3, 'FD');

    const colW = width / cols;
    entry.words.forEach((word, i) => {
      const col = Math.floor(i / rows);
      const row = i % rows;
      const wx = left + 6 + col * colW;
      const wy = boxTop + 9 + row * rowH;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`${i + 1}.`, wx, wy);
      doc.setFont('courier', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text(word, wx + 9, wy);
    });

    y = boxTop + boxH + 12;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('Für die Eltern: So geht es zuhause weiter', left, y);

    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    const steps = [
      '1. Amy Surfwing öffnen: amysurfwing.de (im Browser oder als App).',
      '2. Den Bereich für Erwachsene (Verwaltungsbereich) öffnen.',
      '3. „Aus 24 Sicherungswörtern wiederherstellen“ wählen.',
      '4. Die 24 Wörter oben genau in dieser Reihenfolge eingeben.',
      'Danach sind Zugang und Lernfortschritt dieses Profils wieder da.',
    ];
    steps.forEach((s) => {
      const lines = doc.splitTextToSize(s, width);
      doc.text(lines, left, y);
      y += lines.length * 5.2 + 1.5;
    });

    y += 6;
    doc.setDrawColor(251, 191, 36);
    doc.setFillColor(255, 251, 235);
    const warn = doc.splitTextToSize(
      'Wichtig: Wer diese 24 Wörter kennt, hat Zugriff auf dieses Profil. Bitte sicher aufbewahren, nicht fotografieren und nicht öffentlich teilen. Die Schule gibt dieses Blatt nur an die Erziehungsberechtigten weiter.',
      width - 10,
    );
    const warnH = warn.length * 5 + 8;
    doc.roundedRect(left, y, width, warnH, 3, 3, 'FD');
    doc.setFontSize(9.5);
    doc.setTextColor(146, 64, 14);
    doc.text(warn, left + 5, y + 6.5);
  });

  return doc.output('blob');
}

/** Liest Name + 24 Wörter aller Profile auf diesem Gerät. */
export function collectBackupSheetEntries(
  profiles: { id: string; displayName: string }[],
): BackupSheetEntry[] {
  const result: BackupSheetEntry[] = [];
  for (const p of profiles) {
    try {
      const raw = localStorage.getItem(`aym_p_${p.id}__aym_identity`);
      if (!raw) continue;
      const mnemonic = (JSON.parse(raw) as { mnemonic?: unknown }).mnemonic;
      if (typeof mnemonic !== 'string') continue;
      const words = mnemonic.trim().split(/\s+/);
      if (words.length !== 24) continue;
      result.push({ profileName: p.displayName, words });
    } catch { /* Profil überspringen */ }
  }
  return result;
}
