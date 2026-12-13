// src/move/wordsInput.ts
// 24 Sicherungswörter: aus getipptem Text oder gescanntem QR-Code lesen.
//
// Der QR-Code auf dem Mitnahme-Blatt enthält „AYMW1:“ + die 24 Wörter.
// Er ist genauso geheim wie die Wörter selbst.

export const WORDS_QR_PREFIX = 'AYMW1:';

/** Inhalt für den QR-Code mit den 24 Wörtern */
export function encodeWordsQr(mnemonic: string): string {
  return WORDS_QR_PREFIX + mnemonic.trim().split(/\s+/).join(' ');
}

/**
 * Normalisiert Eingaben wie „1. apple 2. banana …“, Zeilenumbrüche, Großbuchstaben
 * oder den QR-Inhalt „AYMW1:…“ zu „apple banana …“.
 * Gibt null zurück, wenn es nicht genau 24 Wörter sind (die Prüfung der
 * Wortliste selbst macht restoreIdentity).
 */
export function parseWordsInput(raw: string): string | null {
  let text = (raw ?? '').trim();
  if (text.toUpperCase().startsWith(WORDS_QR_PREFIX)) text = text.slice(WORDS_QR_PREFIX.length);
  const words = text
    .toLowerCase()
    .replace(/\d+[.)]?/g, ' ') // Nummerierung „1.“ / „1)“ entfernen
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return words.length === 24 ? words.join(' ') : null;
}

/** Sieht der gescannte Text wie ein Wörter-QR aus? */
export function isWordsQr(raw: string): boolean {
  return (raw ?? '').trim().toUpperCase().startsWith(WORDS_QR_PREFIX);
}
