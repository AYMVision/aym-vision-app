// src/teacher/teacherSetup.ts
// Hilfen für die Einrichtung eines Lehrkraft-Profils.

import { getActiveProfileId } from '../profile/profileStorage';
import { createProfile, loadProfilesIndex, switchToProfile, updateProfileMeta } from '../profile/profileIndex';
import { loadProfile, saveProfile } from '../profile/storage';
import { markFirstRunDone, shouldSkipOnboarding } from '../common/firstRun';
import { ownedContentOf } from '../gating/profileLicense';
import { isTeacherProfile } from '../gating/teacherLicense';
import { initIdentity } from '../identity/useIdentity';

function hasWordsFor(profileId: string): boolean {
  try {
    const raw = localStorage.getItem(`aym_p_${profileId}__aym_identity`);
    return !!raw && typeof JSON.parse(raw)?.publicKeyHex === 'string';
  } catch {
    return false;
  }
}

/**
 * Ist das aktive Profil noch „leer“ (frisches Gerät: das automatisch angelegte erste Profil,
 * ohne Lizenz, ohne 24 Wörter, ohne Spielstand)? Nur dann darf der Lehrkraft-Code dort landen –
 * sonst würde er womöglich im Profil eines Kindes eingelöst.
 */
export function isActiveProfileBlank(): boolean {
  const pid = getActiveProfileId();
  if (!pid) return false;
  if (loadProfilesIndex().length !== 1) return false;
  if ((ownedContentOf(pid) ?? []).length > 0) return false;
  if (hasWordsFor(pid)) return false;
  if (shouldSkipOnboarding()) return false;
  return true;
}

/**
 * Profil, in dem der Lehrkraft-Code eingelöst wird:
 * leeres Erstprofil weiterverwenden, sonst ein neues Profil „Lehrkraft“ anlegen und aktivieren.
 * (Auch bei abgelaufener Lehrkraft-Lizenz: neues Profil – so läuft der neue Code ab heute.)
 */
export function prepareTeacherTargetProfile(): string {
  const pid = getActiveProfileId();
  if (pid && isActiveProfileBlank()) return pid;
  const meta = createProfile('Lehrkraft');
  switchToProfile(meta.id);
  void initIdentity();
  return meta.id;
}

/** Name übernehmen und die Kinder-Begrüßung (Onboarding) überspringen. */
export function finishTeacherProfile(profileId: string, displayName: string): void {
  const name = displayName.trim() || 'Lehrkraft';
  updateProfileMeta(profileId, { displayName: name });
  if (getActiveProfileId() === profileId) {
    const p = loadProfile();
    saveProfile({ ...p, chatName: name, updatedAt: Date.now() });
    markFirstRunDone();
  }
}

/** Für die Anzeige: Gibt es auf dem Gerät NUR Lehrkraft-Profile (Lehrkraft-Gerät)? */
export function isTeacherOnlyDevice(): boolean {
  const profiles = loadProfilesIndex();
  return profiles.length > 0 && profiles.every((p) => isTeacherProfile(p.id));
}
