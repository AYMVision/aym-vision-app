// src/settings/safetyConsent.ts
// Speichert Sorgeberechtigung und Einwilligung zur Belastungsprüfung.

import { recordConsent } from './consentRecords';

const KEY_GUARDIAN = 'aym_guardian_confirmed_v1';
const KEY_SAFETY_CONSENT = 'aym_safety_consent_v1';
const KEY_SAFETY_CONSENT_DATE = 'aym_safety_consent_date_v1';

export type SetupRole = 'guardian' | 'nonguardian' | 'institution';
const KEY_SETUP_ROLE = 'aym_setup_role_v1';
const KEY_PENDING_TAKEOVER = 'aym_pending_takeover_v1';

export function getSetupRole(): SetupRole | null {
  const val = localStorage.getItem(KEY_SETUP_ROLE);
  if (val === 'guardian' || val === 'nonguardian' || val === 'institution') return val;
  return null;
}

export function setSetupRole(role: SetupRole): void {
  localStorage.setItem(KEY_SETUP_ROLE, role);
}

export function isPendingTakeover(): boolean {
  return localStorage.getItem(KEY_PENDING_TAKEOVER) === 'true';
}

export function setPendingTakeover(value: boolean): void {
  if (value) {
    localStorage.setItem(KEY_PENDING_TAKEOVER, 'true');
  } else {
    localStorage.removeItem(KEY_PENDING_TAKEOVER);
  }
}

export function isGuardianConfirmed(): boolean {
  return localStorage.getItem(KEY_GUARDIAN) === 'true';
}

export function setGuardianConfirmed(value: boolean): void {
  if (value) {
    localStorage.setItem(KEY_GUARDIAN, 'true');
  } else {
    localStorage.removeItem(KEY_GUARDIAN);
  }
}

export function isSafetyConsentGiven(): boolean {
  return localStorage.getItem(KEY_SAFETY_CONSENT) === 'true';
}

export function setSafetyConsent(value: boolean): void {
  recordConsent('belastungsschutz', value);
  if (value) {
    localStorage.setItem(KEY_SAFETY_CONSENT, 'true');
    localStorage.setItem(KEY_SAFETY_CONSENT_DATE, new Date().toISOString());
  } else {
    localStorage.removeItem(KEY_SAFETY_CONSENT);
    localStorage.removeItem(KEY_SAFETY_CONSENT_DATE);
  }
}

export function getSafetyConsentDate(): string | null {
  const raw = localStorage.getItem(KEY_SAFETY_CONSENT_DATE);
  if (!raw) return null;
  try {
    return new Date(raw).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return null;
  }
}

export function isSafetyCheckActive(): boolean {
  return isGuardianConfirmed() && isSafetyConsentGiven();
}

export function revokeAllConsents(): void {
  if (isSafetyConsentGiven()) recordConsent('belastungsschutz', false);
  localStorage.removeItem(KEY_GUARDIAN);
  localStorage.removeItem(KEY_SAFETY_CONSENT);
  localStorage.removeItem(KEY_SAFETY_CONSENT_DATE);
}

const KEY_LEARNING_TRACE = 'aym_learning_trace_visible_v1';

export function isLearningTraceVisible(): boolean {
  return localStorage.getItem(KEY_LEARNING_TRACE) === 'true';
}

export function setLearningTraceVisible(value: boolean): void {
  recordConsent('entwicklungsbereiche', value);
  if (value) {
    localStorage.setItem(KEY_LEARNING_TRACE, 'true');
  } else {
    localStorage.removeItem(KEY_LEARNING_TRACE);
  }
}
