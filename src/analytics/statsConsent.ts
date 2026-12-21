// src/analytics/statsConsent.ts
// Einwilligung zur Nutzungsstatistik (Matomo) – gilt für das ganze GERÄT, nicht pro Profil.
// Eltern stimmen beim ersten Besuch (Hinweis), bei der Einrichtung nach Kauf/Code oder im
// Verwaltungsbereich zu. Auf Schulgeräten ist die Statistik immer aus.
//
// Ohne Entscheidung wird Matomo nicht geladen (§ 25 TDDDG).

import { isEducationMode } from '../settings/appSettings';
import { isSpatzJuryActive } from '../jury/spatzJury';
import { isActiveProfileTeacher } from '../gating/teacherLicense';
import { recordConsent } from '../settings/consentRecords';

const KEY = 'aym_stats_consent_v1';
/** Nach dieser Zeit wird erneut gefragt */
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export type StatsConsent = 'granted' | 'denied' | 'unknown';

type Stored = { status: 'granted' | 'denied'; at: number };

function read(): Stored | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Stored;
    if (v?.status !== 'granted' && v?.status !== 'denied') return null;
    return v;
  } catch {
    return null;
  }
}

export function getStatsConsent(now = Date.now()): StatsConsent {
  // Schulgerät, Jury-Gerät (Goldener Spatz) und Lehrkraft-Profil: nie fragen, nie zählen
  if (isEducationMode() || isSpatzJuryActive() || isActiveProfileTeacher()) return 'denied';
  const v = read();
  if (!v) return 'unknown';
  if (typeof v.at !== 'number' || now - v.at > MAX_AGE_MS) return 'unknown';
  return v.status;
}

export function setStatsConsent(granted: boolean, now = Date.now()): void {
  // Jede Entscheidung ist ausdrücklich (Hinweis, Einrichtung, Verwaltungsbereich) → Datum erneuern
  recordConsent('nutzungsstatistik', granted, new Date(now), { renew: true });
  try {
    localStorage.setItem(KEY, JSON.stringify({ status: granted ? 'granted' : 'denied', at: now }));
  } catch { /* ignore */ }
}

/** Soll der Hinweis beim ersten Besuch erscheinen? */
export function shouldAskForStats(): boolean {
  return getStatsConsent() === 'unknown';
}
