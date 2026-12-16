import { aymFetch } from '../identity/handshake';
import { extendBypassUntil } from '../gating/entitlements';
import { loadIdentity } from '../identity/storage';
import { deriveBackendProfileId } from '../identity/keys';
import { getActiveProfileId } from '../profile/profileStorage';
import { TEACHER_CONTENT_ID, isTeacherLicenseActive, storeTeacherGrant } from '../gating/teacherLicense';

const OWNED_CONTENT_KEY = 'aym_owned_content';

function cacheKey(profileId: string): string {
  return `aym_p_${profileId}__${OWNED_CONTENT_KEY}`;
}

function readCached(profileId: string): string[] {
  try {
    const raw = localStorage.getItem(cacheKey(profileId));
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export async function refreshOwnership(): Promise<string[]> {
  const identity = loadIdentity();
  const activeProfileId = getActiveProfileId();
  if (!identity || !activeProfileId) return [];

  const backendProfileId = deriveBackendProfileId(identity.mnemonic);

  try {
    const path = `/api/v1/extension/aym-vision/content?profileId=${encodeURIComponent(backendProfileId)}`;
    const res = await aymFetch(path);
    if (res.status === 404) {
      // Profil hat beim Server (noch) keine Lizenz
      localStorage.setItem(cacheKey(activeProfileId), JSON.stringify([]));
      return [];
    }
    if (!res.ok) return readCached(activeProfileId);
    const raw = await res.json() as { contentId: string; grantedAt?: string | null }[];
    const owned = Array.isArray(raw) ? raw.map(item => item.contentId) : [];
    // Lehrkraft-Zugang: Einlösedatum vom Server merken (12 Monate ab dann)
    const teacher = Array.isArray(raw) ? raw.find(item => item.contentId === TEACHER_CONTENT_ID) : undefined;
    if (teacher) storeTeacherGrant(activeProfileId, teacher.grantedAt ?? null);
    for (const contentId of owned) {
      // Lizenzen gelten pro Profil: die Liste unten (aym_owned_content) ist die Quelle,
      // geprüft in gating/profileLicense.ts. „s1-educator“ wirkt wie Staffel 1 – es gelten die
      // Limits des Geräts (Schulmodus: Wochenlimit laut Einstellung, zu Hause: 1 pro Tag).
      if (contentId === 's1-full') {
        // Jury/Test-Zugang: zeitlich begrenzt ohne Tageslimit
        extendBypassUntil('2026-10-31');
      }
    }
    localStorage.setItem(cacheKey(activeProfileId), JSON.stringify(owned));
    return owned;
  } catch {
    return readCached(activeProfileId);
  }
}

export function isOwnedLocally(profileId: string, contentId: string): boolean {
  return readCached(profileId).includes(contentId);
}

/** True if the season (e.g. 's1') or any of its episodes (e.g. 's1e01') or full-access variant (e.g. 's1-full') is owned. */
export function isSeasonOwnedLocally(profileId: string, season: string): boolean {
  const cached = readCached(profileId);
  return cached.some(id => {
    // Lehrkraft-Lizenz zählt nur, solange sie läuft
    if (id === TEACHER_CONTENT_ID) return isTeacherLicenseActive(profileId);
    return id === season || id.startsWith(season + 'e') || id.startsWith(season + '-');
  });
}
