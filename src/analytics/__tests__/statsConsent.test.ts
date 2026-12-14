import { describe, it, expect, beforeEach } from 'vitest';
import { getStatsConsent, setStatsConsent, shouldAskForStats } from '../statsConsent';
import { loadMatomoIfAllowed, stopMatomo, trackPage, trackEvent, trackConsentGranted } from '../matomo';
import { saveSettings } from '../../settings/appSettings';

function matomoScripts() {
  return Array.from(document.querySelectorAll('script')).filter((s) => s.src.includes('matomo.js'));
}

describe('Nutzungsstatistik nur mit Einwilligung', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
    stopMatomo();
  });

  it('ohne Entscheidung: Hinweis zeigen, Matomo NICHT laden, nichts senden', () => {
    expect(getStatsConsent()).toBe('unknown');
    expect(shouldAskForStats()).toBe(true);
    expect(loadMatomoIfAllowed()).toBe(false);
    trackPage('https://amysurfwing.de/', 'x');
    trackEvent('Chapter Completed', 's1e01', 's1e01c01');
    expect(matomoScripts()).toHaveLength(0);
    expect(window._paq).toBeUndefined();
  });

  it('nach „Ja“: Matomo wird geladen und Seitenaufrufe/Ereignisse werden gesendet', () => {
    setStatsConsent(true);
    expect(shouldAskForStats()).toBe(false);
    expect(loadMatomoIfAllowed()).toBe(true);
    expect(matomoScripts()).toHaveLength(1);
    trackPage('https://amysurfwing.de/stories', 'Stories');
    trackEvent('Chapter Completed', 's1e01', 's1e01c01');
    const cmds = (window._paq as unknown as unknown[][]).map((c) => c[0]);
    expect(cmds).toContain('disableCookies');
    expect(cmds).toContain('trackPageView');
    expect(cmds).toContain('trackEvent');
  });

  it('nach „Nein“ bzw. Widerruf: nichts wird mehr gesendet', () => {
    setStatsConsent(true);
    loadMatomoIfAllowed();
    setStatsConsent(false);
    stopMatomo();
    trackPage('https://amysurfwing.de/', 'x');
    expect(window._paq).toBeUndefined();
    expect(loadMatomoIfAllowed()).toBe(false);
    expect(shouldAskForStats()).toBe(false);
  });

  it('Schulgerät: immer aus, kein Hinweis – auch wenn vorher „Ja“ gespeichert war', () => {
    setStatsConsent(true);
    saveSettings({ educationMode: true });
    expect(getStatsConsent()).toBe('denied');
    expect(shouldAskForStats()).toBe(false);
    expect(loadMatomoIfAllowed()).toBe(false);
    saveSettings({ educationMode: false });
  });

  it('nach 12 Monaten wird erneut gefragt', () => {
    const then = Date.parse('2026-01-01T00:00:00Z');
    setStatsConsent(true, then);
    expect(getStatsConsent(then + 200 * 86_400_000)).toBe('granted');
    expect(getStatsConsent(then + 370 * 86_400_000)).toBe('unknown');
  });

  it('„Statistik zugestimmt“ wird nur mit aktiver Statistik gesendet', () => {
    trackConsentGranted('Hinweis');
    expect(window._paq).toBeUndefined();
    setStatsConsent(true);
    loadMatomoIfAllowed();
    trackConsentGranted('Hinweis');
    const ev = (window._paq as unknown as unknown[][]).find((c) => c[0] === 'trackEvent');
    expect(ev).toEqual(['trackEvent', 'Einwilligung', 'Statistik zugestimmt', 'Hinweis']);
  });
});
