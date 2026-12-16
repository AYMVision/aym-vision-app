// src/gating/entitlements.ts

import { activeProfileOwnsSeason, activeProfileOwnsEpisode } from './profileLicense';
import { isActiveTeacherLicenseActive } from './teacherLicense';

export type Entitlements = {
  bypassAll?: boolean;
  bypassUntil?: string;             // YYYY-MM-DD — bypasses ALL gates (paywall + daily)
  unlockAllEpisodes?: boolean;      // bypasses paywall only, daily pacing stays
  unlockedEpisodes?: string[];
  unlockedEpisodesUntil?: Record<string, string>; // { 's1e01': 'YYYY-MM-DD' } — bypass all gates, time-limited per episode
  paywallOnlyEpisodes?: string[];   // bypasses paywall only for specific episodes, daily pacing stays
};

// Specials that bypass all gates for every user — no purchase needed.
const FREE_COURSES = new Set<string>();

const ENTITLEMENTS_KEY = 'aym-entitlements';

function todayKeyLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getEntitlements(): Entitlements {
  try {
    const raw = localStorage.getItem(ENTITLEMENTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Entitlements;
  } catch {
    return {};
  }
}

export function setEntitlements(data: Entitlements) {
  try {
    localStorage.setItem(ENTITLEMENTS_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export function clearEntitlements() {
  try {
    localStorage.removeItem(ENTITLEMENTS_KEY);
  } catch {
    // ignore storage errors
  }
}

export function isBypassAllActive(): boolean {
  const e = getEntitlements();
  return e.bypassAll === true;
}

export function isBypassUntilActive(): boolean {
  const e = getEntitlements();
  if (!e.bypassUntil) return false;

  return todayKeyLocal() <= e.bypassUntil;
}

export function isEpisodeUnlockedByEntitlement(courseId?: string): boolean {
  if (!courseId) return false;

  const e = getEntitlements();
  return (e.unlockedEpisodes ?? []).includes(courseId);
}

export function isEpisodeUnlockedUntilActive(courseId?: string): boolean {
  if (!courseId) return false;

  const e = getEntitlements();
  const until = e.unlockedEpisodesUntil?.[courseId];
  if (!until) return false;

  return todayKeyLocal() <= until;
}

export function isAllEpisodesUnlocked(): boolean {
  const e = getEntitlements();
  return e.unlockAllEpisodes === true;
}

export function setUnlockAllEpisodes(active: boolean) {
  const current = getEntitlements();
  setEntitlements({ ...current, unlockAllEpisodes: active });
}

/** Lehrkraft-Lizenz gilt für Staffel 1 (bzw. allgemeine Seiten ohne courseId) */
function isTeacherSeasonCourse(courseId?: string): boolean {
  if (courseId && !/^s1(e|-|$)/.test(courseId)) return false;
  return isActiveTeacherLicenseActive();
}

/** Full bypass — paywall AND daily gate */
export function shouldBypassAll(courseId?: string): boolean {
  return (
    FREE_COURSES.has(courseId ?? '') ||
    isBypassAllActive() ||
    isBypassUntilActive() ||
    // Lehrkraft-Zugang: nur im Profil mit eingelöstem Lehrkraft-Code, 12 Monate
    isTeacherSeasonCourse(courseId) ||
    isEpisodeUnlockedByEntitlement(courseId) ||
    isEpisodeUnlockedUntilActive(courseId)
  );
}

export function isEpisodePaywallOnlyUnlocked(courseId?: string): boolean {
  if (!courseId) return false;
  const e = getEntitlements();
  // geräteweit nur noch Test-/Beta-Codes; Lizenzen pro Profil
  return (e.paywallOnlyEpisodes ?? []).includes(courseId) || activeProfileOwnsEpisode(courseId);
}

/**
 * Hat das AKTIVE PROFIL die Staffel dieser Episode (gekauft oder per Code eingelöst)?
 * Lizenzen gelten pro Profil – nicht fürs ganze Gerät.
 */
export function isParentSeasonUnlocked(courseId?: string): boolean {
  if (!courseId) return false;
  const season = courseId.match(/^(s\d+)/)?.[1];
  if (!season) return false;
  return activeProfileOwnsSeason(season);
}

export function unlockEpisodePaywallOnly(courseId: string) {
  const normalized = courseId.trim();
  if (!normalized) return;
  const current = getEntitlements();
  const unlocked = new Set(current.paywallOnlyEpisodes ?? []);
  unlocked.add(normalized);
  setEntitlements({ ...current, paywallOnlyEpisodes: Array.from(unlocked) });
}

/** Paywall bypass only — daily pacing stays intact */
export function shouldBypassPaywall(courseId?: string): boolean {
  return (
    shouldBypassAll(courseId) ||
    isAllEpisodesUnlocked() ||
    isEpisodePaywallOnlyUnlocked(courseId) ||
    isParentSeasonUnlocked(courseId)
  );
}

export function setBypassAll(active: boolean) {
  const current = getEntitlements();

  setEntitlements({
    ...current,
    bypassAll: active,
  });
}

export function setBypassUntil(dateYmd?: string) {
  const current = getEntitlements();
  const next: Entitlements = { ...current };

  if (dateYmd && dateYmd.trim()) {
    next.bypassUntil = dateYmd.trim();
  } else {
    delete next.bypassUntil;
  }

  setEntitlements(next);
}

/**
 * Wie setBypassUntil, aber verlängert nur: Ein früheres Datum überschreibt nie ein
 * späteres (z. B. Jury-Zugang bis 2027 bleibt, auch wenn ein alter Code 2026 setzt).
 */
export function extendBypassUntil(dateYmd: string) {
  const next = dateYmd.trim();
  if (!next) return;
  const current = getEntitlements().bypassUntil;
  if (current && current >= next) return;
  setBypassUntil(next);
}

export function unlockEpisode(courseId: string) {
  const normalized = courseId.trim();
  if (!normalized) return;

  const current = getEntitlements();
  const unlocked = new Set(current.unlockedEpisodes ?? []);
  unlocked.add(normalized);

  setEntitlements({
    ...current,
    unlockedEpisodes: Array.from(unlocked),
  });
}

export function removeUnlockedEpisode(courseId: string) {
  const normalized = courseId.trim();
  if (!normalized) return;

  const current = getEntitlements();
  const unlocked = new Set(current.unlockedEpisodes ?? []);
  unlocked.delete(normalized);

  setEntitlements({
    ...current,
    unlockedEpisodes: Array.from(unlocked),
  });
}

export function unlockEpisodeUntil(courseId: string, date: string) {
  const normalized = courseId.trim();
  const dateTrimmed = date.trim();
  if (!normalized || !dateTrimmed) return;

  const current = getEntitlements();
  setEntitlements({
    ...current,
    unlockedEpisodesUntil: {
      ...current.unlockedEpisodesUntil,
      [normalized]: dateTrimmed,
    },
  });
}

export function resetEntitlements() {
  clearEntitlements();
}