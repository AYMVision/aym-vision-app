// src/gating/teacherLicense.ts
// Pädagogen- und Unterrichtslizenz („Lehrkraft-Zugang“), Code-Typ „s1-teacher“.
//
// - Gilt PRO PROFIL (nie fürs ganze Gerät): nur das Profil, das den Code eingelöst hat,
//   bekommt Staffel 1 komplett frei – alle Kapitel anklickbar, keine Tages-/Wochensperre.
// - Läuft 12 Monate ab dem Einlösen. Das Einlösedatum kommt vom Server (grantedAt),
//   daher setzen Gerätewechsel oder gelöschte Website-Daten die Uhr nicht zurück.
// - Nach Ablauf bleibt das Profil ein Lehrkraft-Profil, hat aber keine Staffel mehr
//   (Hinweis „abgelaufen“ + Verlängerung über einen neuen Code).

import { getActiveProfileId } from '../profile/profileStorage';

export const TEACHER_CONTENT_ID = 's1-teacher';
export const TEACHER_LICENSE_MONTHS = 12;
/** Ab so vielen Tagen vor Ablauf wird erinnert */
export const TEACHER_REMINDER_DAYS = 30;
/** Automatische Abmeldung im Lehrkraft-Profil (eine Schulstunde) */
export const TEACHER_INACTIVITY_MS = 45 * 60 * 1000;

const OWNED_SUFFIX = '__aym_owned_content';
const GRANT_SUFFIX = '__aym_teacher_license';

type StoredGrant = { grantedAt: string };

function readOwned(profileId: string): string[] {
  try {
    const raw = localStorage.getItem(`aym_p_${profileId}${OWNED_SUFFIX}`);
    const v = raw ? JSON.parse(raw) : null;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readGrant(profileId: string): StoredGrant | null {
  try {
    const raw = localStorage.getItem(`aym_p_${profileId}${GRANT_SUFFIX}`);
    const v = raw ? (JSON.parse(raw) as StoredGrant) : null;
    return v && typeof v.grantedAt === 'string' && !Number.isNaN(Date.parse(v.grantedAt)) ? v : null;
  } catch {
    return null;
  }
}

/**
 * Vom Server gemeldetes Einlösedatum speichern (refreshOwnership).
 * Ohne Datum vom Server: ein schon gespeichertes Datum bleibt, sonst gilt „jetzt“.
 */
export function storeTeacherGrant(profileId: string, grantedAt: string | null | undefined, now = new Date()): void {
  const fromServer = grantedAt && !Number.isNaN(Date.parse(grantedAt)) ? new Date(grantedAt).toISOString() : null;
  const existing = readGrant(profileId);
  const value = fromServer ?? existing?.grantedAt ?? now.toISOString();
  if (existing?.grantedAt === value) return;
  try {
    localStorage.setItem(`aym_p_${profileId}${GRANT_SUFFIX}`, JSON.stringify({ grantedAt: value }));
  } catch { /* ignore */ }
}

function addMonths(d: Date, months: number): Date {
  const r = new Date(d.getTime());
  const day = r.getDate();
  r.setMonth(r.getMonth() + months);
  // 31. eines Monats ohne 31. Tag → letzter Tag des Vormonats
  if (r.getDate() < day) r.setDate(0);
  return r;
}

/** Ist dieses Profil ein Lehrkraft-Profil (Lehrkraft-Code eingelöst – aktiv oder abgelaufen)? */
export function isTeacherProfile(profileId: string | null | undefined): boolean {
  if (!profileId) return false;
  return readOwned(profileId).includes(TEACHER_CONTENT_ID);
}

/** Ende der Lizenz (Zeitpunkt, ab dem sie nicht mehr gilt) oder null */
export function teacherLicenseUntil(profileId: string | null | undefined): Date | null {
  if (!isTeacherProfile(profileId)) return null;
  const g = readGrant(profileId as string);
  if (!g) return null;
  // 12 Kalendermonate: eingelöst am 01.03.2026 → gilt bis einschließlich 28.02.2027
  const start = new Date(g.grantedAt);
  start.setHours(0, 0, 0, 0);
  return addMonths(start, TEACHER_LICENSE_MONTHS);
}

export function isTeacherLicenseActive(profileId: string | null | undefined, now = new Date()): boolean {
  if (!isTeacherProfile(profileId)) return false;
  const until = teacherLicenseUntil(profileId);
  // Datum noch unbekannt (z. B. offline direkt nach dem Einlösen): als aktiv werten
  if (!until) return true;
  return now.getTime() < until.getTime();
}

export function isTeacherLicenseExpired(profileId: string | null | undefined, now = new Date()): boolean {
  return isTeacherProfile(profileId) && !isTeacherLicenseActive(profileId, now);
}

/** Ganze Tage bis Ablauf (0 = läuft heute ab); null ohne Lizenz/Datum */
export function teacherDaysLeft(profileId: string | null | undefined, now = new Date()): number | null {
  const until = teacherLicenseUntil(profileId);
  if (!until) return null;
  return Math.max(0, Math.ceil((until.getTime() - now.getTime()) / 86_400_000));
}

/** Erinnerung zeigen? (aktiv und höchstens 30 Tage übrig) */
export function shouldShowTeacherReminder(profileId: string | null | undefined, now = new Date()): boolean {
  if (!isTeacherLicenseActive(profileId, now)) return false;
  const left = teacherDaysLeft(profileId, now);
  return left !== null && left <= TEACHER_REMINDER_DAYS;
}

/** Letzter Gültigkeitstag als „TT.MM.JJJJ“ */
export function formatTeacherUntil(profileId: string | null | undefined): string | null {
  const until = teacherLicenseUntil(profileId);
  if (!until) return null;
  const last = new Date(until.getTime() - 1);
  return last.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// ── Aktives Profil ──────────────────────────────────────────────────────────

export function isActiveProfileTeacher(): boolean {
  return isTeacherProfile(getActiveProfileId());
}

export function isActiveTeacherLicenseActive(now = new Date()): boolean {
  return isTeacherLicenseActive(getActiveProfileId(), now);
}

/** Gibt es auf dem Gerät irgendein Lehrkraft-Profil? (für Statistik/Einwilligungen) */
export function deviceHasTeacherProfile(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith('aym_p_') || !k.endsWith(OWNED_SUFFIX)) continue;
      const id = k.slice('aym_p_'.length, -OWNED_SUFFIX.length);
      if (isTeacherProfile(id)) return true;
    }
  } catch { /* ignore */ }
  return false;
}
