// src/analytics/matomo.ts
// Matomo (eigener Server) – wird NUR nach Einwilligung geladen.
// Ohne Cookies, IP-Kürzung serverseitig. Seitenaufrufe sendet die App mit bereinigter Adresse.

import { getStatsConsent } from './statsConsent';

const MATOMO_URL = 'https://matomo.amysurfwing.de/';
const SITE_ID = '1';

type Paq = unknown[][] & { push: (cmd: unknown[]) => void };

declare global {
  interface Window {
    _paq?: Paq;
    __aymMatomoLoaded?: boolean;
  }
}

/** Lädt Matomo einmalig – aber nur, wenn eingewilligt wurde (und nicht im Schulmodus). */
export function loadMatomoIfAllowed(): boolean {
  if (getStatsConsent() !== 'granted') return false;
  if (typeof window === 'undefined' || window.__aymMatomoLoaded) return !!window.__aymMatomoLoaded;

  const paq = (window._paq = window._paq || ([] as unknown as Paq));
  paq.push(['disableCookies']);
  paq.push(['requireConsent']);
  paq.push(['setConsentGiven']);
  paq.push(['enableLinkTracking']);
  paq.push(['setTrackerUrl', MATOMO_URL + 'matomo.php']);
  paq.push(['setSiteId', SITE_ID]);

  const s = document.createElement('script');
  s.async = true;
  s.src = MATOMO_URL + 'matomo.js';
  document.head.appendChild(s);

  window.__aymMatomoLoaded = true;
  return true;
}

/** Nach Widerruf: Matomo sendet ab sofort nichts mehr. */
export function stopMatomo(): void {
  if (typeof window === 'undefined') return;
  if (window._paq) window._paq.push(['forgetConsentGiven']);
  // Weitere Aufrufe der App laufen ins Leere
  window._paq = undefined;
  window.__aymMatomoLoaded = false;
}

function paq(): Paq | null {
  if (typeof window === 'undefined' || !window.__aymMatomoLoaded) return null;
  // Zustimmung bei jedem Aufruf prüfen: z. B. nach Wechsel ins Lehrkraft-Profil nichts senden
  if (getStatsConsent() !== 'granted') return null;
  return window._paq ?? null;
}

export function trackPage(url: string, title: string): void {
  const p = paq();
  if (!p) return;
  p.push(['setCustomUrl', url]);
  p.push(['setDocumentTitle', title]);
  p.push(['trackPageView']);
}

/** Wo zugestimmt wurde – für die Zahl der Zustimmungen in Matomo */
export type ConsentPlace = 'Hinweis' | 'Einrichtung' | 'Verwaltungsbereich';

/** Einmaliges Ereignis direkt nach der Zustimmung (erst dann ist Matomo aktiv). */
export function trackConsentGranted(place: ConsentPlace): void {
  trackEvent('Einwilligung', 'Statistik zugestimmt', place);
}

export function trackEvent(category: string, action: string, name?: string, value?: number): void {
  const p = paq();
  if (!p) return;
  const cmd: unknown[] = ['trackEvent', category, action];
  if (name !== undefined) cmd.push(name);
  if (value !== undefined) cmd.push(value);
  p.push(cmd);
}
