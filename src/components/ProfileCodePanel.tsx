// src/components/ProfileCodePanel.tsx
// Verwaltungsbereich (Schulmodus): Zugangscode nachträglich für ein bestehendes Profil einlösen.
// Lizenzen gelten pro Profil – jedes Kind braucht seinen eigenen Code.

import { useState } from 'react';
import { loadProfilesIndex } from '../profile/profileIndex';
import { getActiveProfileId, setActiveProfileId } from '../profile/profileStorage';
import { profileOwnsSeason } from '../gating/profileLicense';
import { redeemForActiveProfile, redeemOutcomeMessage } from '../shop/redeemForActiveProfile';
import VoucherCodeEntry from '../shop/VoucherCodeEntry';
import { formatTeacherUntil, isTeacherLicenseExpired, isTeacherProfile } from '../gating/teacherLicense';
import { finishTeacherProfile } from '../teacher/teacherSetup';

export default function ProfileCodePanel() {
  const [tick, setTick] = useState(0);
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [okFor, setOkFor] = useState<string | null>(null);

  const profiles = loadProfilesIndex();
  void tick;

  async function redeem(profileId: string, voucherId: string) {
    setBusy(true);
    setError(null);
    const previous = getActiveProfileId();
    setActiveProfileId(profileId);
    try {
      const outcome = await redeemForActiveProfile(voucherId);
      if (outcome.kind === 'ok') {
        if (isTeacherProfile(profileId)) {
          const name = loadProfilesIndex().find((x) => x.id === profileId)?.displayName ?? '';
          finishTeacherProfile(profileId, name);
        }
        setOkFor(profileId);
        setOpenFor(null);
        setTick((v) => v + 1);
      } else {
        setError(redeemOutcomeMessage(outcome));
      }
    } finally {
      if (previous) setActiveProfileId(previous);
      setBusy(false);
    }
  }

  if (profiles.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">Zugangscodes der Profile</h3>
        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
          Jedes Kinderprofil braucht einen eigenen Zugangscode. Fehlt er bei einem Profil, kann er hier
          nachträglich eingescannt werden.
        </p>
      </div>

      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
        {profiles.map((p) => {
          const has = profileOwnsSeason(p.id, 's1');
          return (
            <li key={p.id} className="px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-800">{p.displayName || 'ohne Namen'}</span>
                {isTeacherProfile(p.id) ? (
                  <span className={`text-xs font-semibold ${isTeacherLicenseExpired(p.id) ? 'text-amber-700' : 'text-teal-700'}`}>
                    🧑‍🏫 Lehrkraft-Lizenz {isTeacherLicenseExpired(p.id) ? 'abgelaufen' : `bis ${formatTeacherUntil(p.id) ?? '…'}`}
                  </span>
                ) : has ? (
                  <span className="text-xs font-semibold text-emerald-700">
                    ✓ Staffel 1 vorhanden{okFor === p.id ? ' – Code eingelöst' : ''}
                  </span>
                ) : openFor === p.id ? null : (
                  <button
                    type="button"
                    onClick={() => { setOpenFor(p.id); setError(null); }}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    Code einscannen
                  </button>
                )}
              </div>
              {openFor === p.id && !has && (
                <div className="mt-3 space-y-2">
                  <VoucherCodeEntry
                    onCode={(id) => void redeem(p.id, id)}
                    busy={busy}
                    error={error}
                    onInputChange={() => setError(null)}
                    submitLabel="Für dieses Profil einlösen"
                  />
                  <button
                    type="button"
                    onClick={() => { setOpenFor(null); setError(null); }}
                    className="w-full text-center text-xs text-slate-500 hover:text-slate-700"
                  >
                    Abbrechen
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
