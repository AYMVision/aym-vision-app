import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActiveProfileId, setActiveProfileId } from './profileStorage';
import { loadProfilesIndex } from './profileIndex';
import { TEACHER_INACTIVITY_MS, isTeacherProfile } from '../gating/teacherLicense';

const TIMEOUT_MS = 5 * 60 * 1000; // 5 Minuten

/** Lehrkraft-Profil: 45 Minuten (eine Schulstunde) – sonst springt das Bild mitten im Unterricht weg */
export function inactivityTimeoutFor(profileId: string | null): number {
  return isTeacherProfile(profileId) ? TEACHER_INACTIVITY_MS : TIMEOUT_MS;
}
const EVENTS = ['touchstart', 'scroll', 'click', 'keydown', 'mousemove'] as const;

export function useInactivityLogout(reloadProfile: () => void, activeProfileId: string | null) {
  const navigate = useNavigate();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Kein Profil aktiv → Timer löschen und nichts einrichten
    if (!activeProfileId) {
      if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
      return;
    }

    // Single-Profil ohne PIN: kein Logout nötig – es gibt nur diese eine Person.
    // Logout-Feature ist für Schulgeräte (mehrere Kinder teilen ein Gerät).
    const profiles = loadProfilesIndex();
    if (profiles.length === 1 && !profiles[0].pinHash) {
      if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
      return;
    }

    function logout() {
      const profileId = getActiveProfileId();
      if (profileId) {
        const path = window.location.hash.replace(/^#/, '') || window.location.pathname;
        if (path && path !== '/') {
          localStorage.setItem(
            `aym-return-path-${profileId}`,
            JSON.stringify({ path, at: Date.now() }),
          );
        }
      }
      setActiveProfileId(null);
      reloadProfile();
      navigate('/');
    }

    function reset() {
      // Profil zwischenzeitlich abgemeldet → Timer stoppen, kein neues Timeout
      if (!getActiveProfileId()) {
        if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
        return;
      }
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(logout, inactivityTimeoutFor(getActiveProfileId()));
    }

    reset();
    EVENTS.forEach((e) => window.addEventListener(e, reset, { passive: true }));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      EVENTS.forEach((e) => window.removeEventListener(e, reset));
    };
  // activeProfileId als Dep: Effect re-aktiviert sich bei Login/Logout/Profilwechsel.
  // reloadProfile und navigate sind stabile Referenzen.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProfileId]);
}
