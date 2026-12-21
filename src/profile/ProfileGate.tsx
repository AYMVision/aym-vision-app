// src/profile/ProfileGate.tsx
// App-weite Profilsperre: Gibt es mehrere Profile (oder ein Profil mit PIN) und
// ist keines angemeldet, wird statt der Seite nur die Profilauswahl gezeigt.
// So kann niemand ohne Profil/PIN weiterspielen ("Geisterprofil").

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileSwitcherModal from '../components/ProfileSwitcherModal';
import { useProfile } from './useProfile';
import { isEducationMode } from '../settings/appSettings';

export function ProfileGateScreen({ onUnlocked }: { onUnlocked: () => void }) {
  const navigate = useNavigate();
  const { reloadProfile } = useProfile();
  const [, setTick] = useState(0);
  const edu = isEducationMode();

  return (
    <div className="fixed inset-0 z-40 bg-gradient-to-br from-teal-50 via-white to-white">
      <div className="mx-auto max-w-md px-6 pt-16 text-center">
        <div className="text-5xl">👋</div>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Wer spielt?</h1>
        <p className="mt-2 text-sm text-slate-500">Bitte wähle dein Profil aus.</p>
        <button
          type="button"
          onClick={() => navigate('/adult-settings')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:border-slate-300 hover:text-slate-800 transition-colors shadow-sm"
        >
          <span>⚙</span>
          {edu ? 'Verwaltungsbereich (für Lehrkräfte)' : 'Verwaltungsbereich'}
        </button>
      </div>
      <ProfileSwitcherModal
        onClose={() => {}}
        onSwitched={() => {
          reloadProfile();
          setTick((t) => t + 1);
          onUnlocked();
        }}
      />
    </div>
  );
}
