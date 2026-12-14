// src/jury/spatzJury.ts
// Jury-Zugang GOLDENER SPATZ 2027.
//
// Die Jury gibt auf /spatz einen festen Jury-Code ein (oder öffnet den Link mit ?code=…).
// Die App prüft ihn selbst – ohne Server. Er funktioniert beliebig oft, auf jedem Gerät
// und auch nach einer Safari-Löschung. Danach gilt auf DIESEM Gerät bis zum Stichtag:
// ganze Staffel ohne Wartezeit, keine Statistik, kein Kauf-/Eltern-Weg im Onboarding.
//
// Bis zum Stichtag NICHT auf Freigabe über den Server umstellen (sonst greift der Code nicht mehr).
//
// Alles an einer Stelle, damit es später (Freigabe über den Server) nur hier
// angepasst werden muss.

import { extendBypassUntil } from '../gating/entitlements';

/** Letzter Tag des Jury-Zugangs (Formular Goldener Spatz: gültig bis 30. Juni 2027) */
export const SPATZ_JURY_UNTIL = '2027-06-30';

/** Der Jury-Code (Schreibweise egal: Groß/klein, Leerzeichen und Bindestriche werden ignoriert) */
export const SPATZ_JURY_CODE = 'SPATZ-27-KXRM';

const KEY = 'aym_jury_spatz_v1';

function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Ist das der Jury-Code – und ist der Jury-Zeitraum noch nicht vorbei? */
export function isValidSpatzJuryCode(input: string, now = new Date()): boolean {
  if (todayKeyLocal(now) > SPATZ_JURY_UNTIL) return false;
  return normalizeCode(input) === normalizeCode(SPATZ_JURY_CODE);
}

/** Ist der Jury-Zeitraum vorbei? (für eine passende Meldung) */
export function isSpatzJuryPeriodOver(now = new Date()): boolean {
  return todayKeyLocal(now) > SPATZ_JURY_UNTIL;
}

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

/** Nach richtigem Jury-Code auf /spatz: Jury-Zugang für dieses Gerät aktivieren. */
export function activateSpatzJury(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ until: SPATZ_JURY_UNTIL, at: Date.now() }));
  } catch { /* ignore */ }
  // Ganze Staffel ohne Wartezeit bis zum Stichtag (ein früheres Datum überschreibt das nie)
  extendBypassUntil(SPATZ_JURY_UNTIL);
}
