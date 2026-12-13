// src/challenges/ActiveChallengeBanner.tsx
// Schmale Erinnerung auf dem Profil: die zuletzt angenommene, noch nicht gemeisterte Challenge.
// Erscheint nur, wenn es eine solche Challenge gibt.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  loadChallengeStatuses,
  markChallengeCompleted,
  type StoredChallengeStatus,
} from '../story-v02/runtime/storyResponseStore';
import { groupForTab } from './challengeGroups';

function pickActive(): { current: StoredChallengeStatus | null; more: number } {
  const groups = groupForTab(loadChallengeStatuses(), 'active');
  const all = groups.flatMap((g) => g.items);
  if (all.length === 0) return { current: null, more: 0 };
  // neueste Episode zuerst, darin das späteste Kapitel
  const first = groups[0].items[groups[0].items.length - 1];
  return { current: first, more: all.length - 1 };
}

export default function ActiveChallengeBanner() {
  const { t } = useTranslation('profile');
  const [state, setState] = useState(pickActive);
  const [celebrate, setCelebrate] = useState(false);

  if (celebrate) {
    return (
      <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-100 px-4 py-3 text-center text-sm font-extrabold text-emerald-800 animate-pulse">
        🎉 {t('challenges.celebrationText', { defaultValue: 'Wow, du bist großartig!' })}
      </div>
    );
  }

  const c = state.current;
  if (!c) return null;

  function done() {
    if (!c) return;
    markChallengeCompleted(c.challengeId, c.courseId);
    setCelebrate(true);
    window.setTimeout(() => {
      setCelebrate(false);
      setState(pickActive());
    }, 3000);
  }

  return (
    <div className="mt-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4 py-3 shadow-sm">
      <div className="text-xs font-bold text-emerald-800">
        🌱 {t('challenges.bannerTitle', { defaultValue: 'Deine angenommene Challenge:' })}
      </div>
      <div className="mt-1 text-sm text-slate-800 leading-snug">{c.promptText ?? c.challengeId}</div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={done}
          className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500 active:scale-95 transition-all"
        >
          {t('challenges.markDone', { defaultValue: "Hab's gemacht! ✓" })}
        </button>
        {state.more > 0 && (
          <Link
            to="/challenges"
            state={{ backTo: '/profile' }}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
          >
            {t('challenges.bannerMore', { defaultValue: '+{{count}} weitere →', count: state.more })}
          </Link>
        )}
      </div>
    </div>
  );
}
