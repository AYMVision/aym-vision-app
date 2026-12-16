// src/gating/profileLicense.ts
// Lizenzen gelten PRO PROFIL.
//
// Quelle: die Liste der Inhalte, die der Server für das Profil zurückgibt
// (gespeichert unter aym_p_{profilId}__aym_owned_content, geschrieben von refreshOwnership).
//
// Übergang für ältere Geräte: Früher wurde eine gekaufte Staffel geräteweit vermerkt.
// Diese Vermerke werden beim Start in eine Übergangsliste verschoben. Sie gelten nur noch
// für Profile mit 24 Wörtern, die noch nie beim Server geprüft wurden – bis zur ersten Prüfung.
// So wird kein zahlendes Kind ausgesperrt, Geschwister ohne eigene Lizenz aber schon.

import { getActiveProfileId } from '../profile/profileStorage';
import { TEACHER_CONTENT_ID, isTeacherLicenseActive } from './teacherLicense';

const OWNED_SUFFIX = '__aym_owned_content';
const LEGACY_KEY = 'aym-legacy-season-unlock';
const ENTITLEMENTS_KEY = 'aym-entitlements';

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** Inhalte laut Server für dieses Profil; null = noch nie geprüft */
export function ownedContentOf(profileId: string): string[] | null {
  const v = readJson(`aym_p_${profileId}${OWNED_SUFFIX}`);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null;
}

function hasWords(profileId: string): boolean {
  const v = readJson(`aym_p_${profileId}__aym_identity`) as { publicKeyHex?: unknown } | undefined;
  return typeof v?.publicKeyHex === 'string';
}

function legacySeasons(): string[] {
  const v = readJson(LEGACY_KEY);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

/** Ganze Staffel: 's1' oder Varianten wie 's1-educator' / 's1-full' – nicht einzelne Episoden ('s1e01') */
function ownsSeason(owned: string[], season: string, profileId: string): boolean {
  return owned.some((id) => {
    if (id !== season && !id.startsWith(season + '-')) return false;
    // Lehrkraft-Lizenz zählt nur, solange sie läuft (12 Monate ab Einlösen)
    if (id === TEACHER_CONTENT_ID) return isTeacherLicenseActive(profileId);
    return true;
  });
}

/** Hat das Profil die Staffel (z. B. 's1') – gekauft oder per Code eingelöst? */
export function profileOwnsSeason(profileId: string, season: string): boolean {
  const owned = ownedContentOf(profileId);
  if (owned) return ownsSeason(owned, season, profileId);
  // noch nie geprüft: nur mit 24 Wörtern und altem Gerätevermerk
  return hasWords(profileId) && legacySeasons().includes(season);
}

export function activeProfileOwnsSeason(season: string): boolean {
  const pid = getActiveProfileId();
  return pid ? profileOwnsSeason(pid, season) : false;
}

/** Einzelne Episode (z. B. 's1e01') für das aktive Profil lizenziert? */
export function activeProfileOwnsEpisode(courseId: string): boolean {
  const pid = getActiveProfileId();
  if (!pid) return false;
  return (ownedContentOf(pid) ?? []).includes(courseId);
}

/**
 * Einmalig beim Start: geräteweite Staffel-Vermerke (aus Käufen/Codes) entfernen
 * und in die Übergangsliste verschieben. Episoden-Vermerke aus Test-/Beta-Codes
 * (z. B. 's1e01') bleiben geräteweit.
 */
export function migrateDeviceSeasonUnlocks(): boolean {
  const e = (readJson(ENTITLEMENTS_KEY) ?? {}) as { paywallOnlyEpisodes?: string[] } & Record<string, unknown>;
  const list = Array.isArray(e.paywallOnlyEpisodes) ? e.paywallOnlyEpisodes : [];
  const seasons = list.filter((id) => /^s\d+$/.test(id));
  if (seasons.length === 0) return false;
  const legacy = new Set([...legacySeasons(), ...seasons]);
  try {
    localStorage.setItem(LEGACY_KEY, JSON.stringify([...legacy]));
  } catch { /* ignore */ }
  try {
    localStorage.setItem(ENTITLEMENTS_KEY, JSON.stringify({ ...e, paywallOnlyEpisodes: list.filter((id) => !seasons.includes(id)) }));
  } catch { /* ignore */ }
  return true;
}
