// src/move/moveActions.ts
// Bausteine für den Umzugs-Ablauf: Zielprofil bestimmen, 24 Wörter übernehmen.

import { restoreIdentity } from '../identity/keys';
import { saveRestoredIdentity } from '../identity/storage';
import { resetIdentityCache } from '../identity/useIdentity';
import { refreshOwnership } from '../shop/ownership';
import { restoreProgressFromBackend } from '../progress/backendProgressSync';
import { fetchCompletionCertificate } from '../shop/completionCertificate';
import { setActiveProfileId } from '../profile/profileStorage';
import { getProfileMeta } from '../profile/profileIndex';
import { findProfileWithPublicKey, publicKeyOfProfile } from './profileBackup';

/** Hat das Profil noch keinen Spielstand und keine 24 Wörter? */
export function isProfileEmpty(profileId: string): boolean {
  if (publicKeyOfProfile(profileId)) return false;
  try {
    const raw = localStorage.getItem(`aym_p_${profileId}__aym_user_profile`);
    if (!raw) return true;
    const p = JSON.parse(raw) as { progress?: { completedChapters?: object; completedEpisodes?: object } };
    const chapters = Object.keys(p?.progress?.completedChapters ?? {}).length;
    const episodes = Object.keys(p?.progress?.completedEpisodes ?? {}).length;
    return chapters === 0 && episodes === 0;
  } catch {
    return true;
  }
}

export type WordsResult =
  | { ok: true; owned: string[]; certificate: boolean }
  | { ok: false; reason: 'invalid' }
  | { ok: false; reason: 'duplicate'; profileId: string; profileName: string }
  | { ok: false; reason: 'other-words'; profileName: string }
  | { ok: false; reason: 'network' };

/**
 * Übernimmt die 24 Wörter in das Zielprofil:
 * prüft sie, verhindert Doppelungen, holt Staffel und Fortschritt vom Server.
 * Das Zielprofil wird dabei zum aktiven Profil.
 */
export async function applyWordsToProfile(words: string, targetProfileId: string): Promise<WordsResult> {
  let identity;
  try {
    identity = await restoreIdentity(words);
  } catch {
    return { ok: false, reason: 'invalid' };
  }

  const dup = findProfileWithPublicKey(identity.publicKeyHex, targetProfileId);
  if (dup) return { ok: false, reason: 'duplicate', profileId: dup.id, profileName: dup.displayName };

  const existing = publicKeyOfProfile(targetProfileId);
  if (existing && existing !== identity.publicKeyHex) {
    return { ok: false, reason: 'other-words', profileName: getProfileMeta(targetProfileId)?.displayName ?? '' };
  }

  setActiveProfileId(targetProfileId);
  saveRestoredIdentity(identity);
  resetIdentityCache();

  try {
    const owned = await refreshOwnership();
    try {
      await restoreProgressFromBackend();
    } catch { /* Fortschritt vom Server ist optional */ }
    // Abschluss-Urkunde wiederherstellen (Server berechnet sie bei Bedarf)
    const certificate = await fetchCompletionCertificate().catch(() => false);
    return { ok: true, owned, certificate };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

/** Lesbarer Name für eine Staffel-Kennung */
export function contentLabel(id: string): string {
  if (id === 's1-teacher') return 'Staffel 1 (Lehrkraft-Lizenz)';
  if (id === 's1' || id === 's1-educator' || id === 's1-full') return 'Staffel 1';
  const m = id.match(/^s(\d+)/);
  return m ? `Staffel ${m[1]}` : id;
}
