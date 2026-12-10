// src/profile/profileGateRules.ts
// Regeln für die App-weite Profilsperre (siehe ProfileGate.tsx).

import { loadProfilesIndex } from './profileIndex';
import { getActiveProfileId } from './profileStorage';

// Seiten, die ohne angemeldetes Profil erreichbar bleiben:
// Verwaltung (eigenes Passwort) sowie rechtliche/informative Seiten.
const EXEMPT_PREFIXES = [
  '/adult-settings',
  '/parents',
  '/adult-setup',
  '/voucher-admin',
  '/schule-einrichten',
  '/test-settings',
  '/impressum',
  '/privacy',
  '/datenschutzhinweise',
  '/datenschutz-kinder',
  '/agb',
  '/widerruf',
  '/systemvoraussetzungen',
  '/hilfe',
  '/faq',
  '/quellen',
  '/presse',
  '/fuer-schulen',
  '/fuer-organisationen',
  '/anfrage',
  '/dev',
];

export function isExempt(pathname: string): boolean {
  return EXEMPT_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

/** true, wenn die Seite gesperrt werden muss, bis ein Profil gewählt ist. */
export function needsProfileGate(pathname: string): boolean {
  if (isExempt(pathname)) return false;
  if (getActiveProfileId()) return false;
  const profiles = loadProfilesIndex();
  return profiles.length >= 2 || profiles.some((p) => !!p.pinHash);
}
