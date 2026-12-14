// src/jury/spatzJury.ts
// Jury-Zugang GOLDENER SPATZ 2027.
//
// Die Jury löst auf /spatz einen normalen Server-Code ein (wie jeder andere Code).
// Danach gilt auf DIESEM Gerät bis zum Stichtag: ganze Staffel ohne Wartezeit,
// keine Statistik, kein Kauf-/Eltern-Weg im Onboarding.
//
// Alles an einer Stelle, damit es später (Freigabe über den Server) nur hier
// angepasst werden muss.

import { extendBypassUntil } from '../gating/entitlements';

/** Letzter Tag des Jury-Zugangs (Formular Goldener Spatz: gültig bis 30. Juni 2027) */
export const SPATZ_JURY_UNTIL = '2027-06-30';

const KEY = 'aym_jury_spatz_v1';

function todayKeyLocal(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Ist auf diesem Gerät der Jury-Zugang aktiv (und noch nicht abgelaufen)? */
export function isSpatzJuryActive(now = new Date()): boolean {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const v = JSON.parse(raw) as { until?: string };
    if (typeof v?.until !== 'string') return false;
    return todayKeyLocal(now) <= v.until;
  } catch {
    return false;
  }
}

/** Nach erfolgreichem Einlösen auf /spatz: Jury-Zugang für dieses Gerät aktivieren. */
export function activateSpatzJury(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ until: SPATZ_JURY_UNTIL, at: Date.now() }));
  } catch { /* ignore */ }
  // Ganze Staffel ohne Wartezeit bis zum Stichtag (ein früheres Datum überschreibt das nie)
  extendBypassUntil(SPATZ_JURY_UNTIL);
}
