// src/gating/educatorBypassCleanup.ts
// Bis Dezember 2026 hat eine Schul-Lizenz („s1-educator“) auf dem Gerät den Schalter
// „alles frei“ gesetzt – damit galten weder Wochen- noch Tageslimit, und alle Inhalte
// waren offen. Seitdem wirkt „s1-educator“ wie eine normale Staffel-1-Lizenz.
//
// Diese Aufräumfunktion läuft beim App-Start (ohne Internet) und entfernt den alten
// Schalter auf Geräten, auf denen er von einer Schul-Lizenz stammt.
// Test-Freischaltungen (z. B. AMY-DEV) auf anderen Geräten bleiben unberührt.

import { getEntitlements, setBypassAll } from './entitlements';
import { isEducationMode } from '../settings/appSettings';

const OWNED_SUFFIX = '__aym_owned_content';

function deviceHasEducatorLicense(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith('aym_p_') || !k.endsWith(OWNED_SUFFIX)) continue;
      const owned = JSON.parse(localStorage.getItem(k) ?? '[]') as unknown;
      if (Array.isArray(owned) && owned.includes('s1-educator')) return true;
    }
  } catch { /* ignore */ }
  return false;
}

/** Gibt true zurück, wenn aufgeräumt wurde. */
export function cleanupEducatorBypass(): boolean {
  if (getEntitlements().bypassAll !== true) return false;
  if (!deviceHasEducatorLicense() && !isEducationMode()) return false;
  setBypassAll(false);
  // Staffel 1 bleibt für die Profile mit eigenem Code erhalten (Lizenz pro Profil)
  return true;
}
