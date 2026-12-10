// src/shop/redeemForActiveProfile.ts
// Löst einen Gutschein-Code für das gerade aktive Profil ein.
// Einlösen = prüfen: Der Server sucht den Code, schaltet frei und löscht ihn.

import { ensureIdentity } from '../identity/storage';
import { initIdentity } from '../identity/useIdentity';
import { aymFetch } from '../identity/handshake';
import { refreshOwnership } from './ownership';

export type RedeemOutcome =
  | { kind: 'ok' }
  | { kind: 'invalid' }        // Code unbekannt oder schon benutzt (404)
  | { kind: 'error'; status: number }
  | { kind: 'network' };

export async function redeemForActiveProfile(voucherId: string): Promise<RedeemOutcome> {
  try {
    // Identität (24 Wörter) wird seit 27.11. nicht mehr automatisch angelegt,
    // sondern erst beim Kauf/Einlösen — hier also sicherstellen, dass es sie gibt.
    const identity = await ensureIdentity();
    await initIdentity(); // Cache für useIdentity() aktualisieren
    const { deriveBackendProfileId } = await import('../identity/keys');
    const backendProfileId = deriveBackendProfileId(identity.mnemonic);
    const body = JSON.stringify({ voucherId, profileId: backendProfileId, termsVersion: null });
    const res = await aymFetch('/api/v1/extension/aym-vision/voucher/redeem', { method: 'POST', body });
    // 409 = dieses Profil hat den Zugang schon — gilt als Erfolg
    if (res.ok || res.status === 409) {
      await refreshOwnership();
      return { kind: 'ok' };
    }
    if (res.status === 404) return { kind: 'invalid' };
    return { kind: 'error', status: res.status };
  } catch (e) {
    // Den echten Grund in die Konsole schreiben, damit Fehler auffindbar sind
    console.error('[redeemForActiveProfile]', e);
    return { kind: 'network' };
  }
}

export function redeemOutcomeMessage(outcome: RedeemOutcome): string | null {
  switch (outcome.kind) {
    case 'ok':
      return null;
    case 'invalid':
      return 'Dieser Code ist ungültig oder wurde schon benutzt. Bitte einen anderen Code verwenden.';
    case 'error':
      return `Das hat nicht geklappt (Fehler ${outcome.status}). Bitte noch einmal versuchen.`;
    case 'network':
      return 'Keine Verbindung zum Server. Bitte Internet prüfen und noch einmal versuchen.';
  }
}
