// src/shop/completionCertificate.ts
// Abschluss-Urkunde (Staffel 1) vom Server holen.
//
// Der Server speichert kein Zertifikat, sondern berechnet es bei Bedarf aus den
// Abschlussmeldungen. Damit lässt sich die Urkunde z. B. nach einem Gerätewechsel
// (24 Wörter eingegeben) wiederherstellen.

import { aymFetch } from '../identity/handshake';
import { loadIdentity } from '../identity/storage';
import { deriveBackendProfileId } from '../identity/keys';
import { getActiveProfileId } from '../profile/profileStorage';
import { loadProfile } from '../profile/storage';

export function certificateKey(profileId: string): string {
  return `aym_p_${profileId}__aym_completion_cert`;
}

/**
 * Holt die Urkunde für das aktive Profil, falls die Staffel abgeschlossen ist
 * und auf dem Gerät noch keine liegt. Gibt true zurück, wenn danach eine Urkunde vorhanden ist.
 */
export async function fetchCompletionCertificate(): Promise<boolean> {
  const profileId = getActiveProfileId();
  const identity = loadIdentity();
  if (!profileId || !identity) return false;
  if (localStorage.getItem(certificateKey(profileId))) return true;

  try {
    const backendProfileId = deriveBackendProfileId(identity.mnemonic);
    const res = await aymFetch(
      `/api/v1/extension/aym-vision/certificate?profileId=${encodeURIComponent(backendProfileId)}`,
    );
    if (res.status !== 200) return false; // 204 = noch nicht abgeschlossen, 404 = Server noch ohne Funktion
    const data = (await res.json().catch(() => null)) as {
      completionCertificate?: { hash?: string; verifyUrl?: string; completedAt?: string };
    } | null;
    const c = data?.completionCertificate;
    if (!c?.hash) return false;

    const profile = loadProfile();
    localStorage.setItem(
      certificateKey(profileId),
      JSON.stringify({
        hash: c.hash,
        verifyUrl: c.verifyUrl ?? '',
        courseId: 's1e05',
        completionDate: c.completedAt ?? new Date().toISOString(),
        chatName: profile.chatName ?? '',
        avatarBaseId: profile.avatarBaseId ?? 'kid_01',
      }),
    );
    return true;
  } catch {
    return false;
  }
}
