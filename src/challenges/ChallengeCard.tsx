// src/challenges/ChallengeCard.tsx
// Eine Challenge-Karte. Gemeisterte Challenges werden kompakt gezeigt.

import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { markBonusUnlocked } from '../bonus/bonusSeen';
import type { StoredChallengeStatus } from '../story-v02/runtime/storyResponseStore';
import { challengeState } from './challengeGroups';

type Props = {
  c: StoredChallengeStatus;
  onAccept: (c: StoredChallengeStatus) => void;
  onComplete: (c: StoredChallengeStatus) => void;
};

export default function ChallengeCard({ c, onAccept, onComplete }: Props) {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  const state = challengeState(c);
  const text = c.promptText ?? c.challengeId;

  const bonusLink = c.linkTo ? (
    <button
      type="button"
      onClick={() => {
        if (c.linkBonusId) markBonusUnlocked(c.linkBonusId);
        navigate(c.linkTo!);
      }}
      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50 active:scale-95 transition-transform"
    >
      {c.linkContent && <span className="text-slate-500 font-semibold">{c.linkContent}</span>}
      {c.linkContent && <span className="text-slate-300 mx-1">·</span>}
      {c.linkLabel ?? 'Öffnen →'}
    </button>
  ) : null;

  if (state === 'done') {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
        <div className="flex items-start gap-2">
          <span className="shrink-0">✨</span>
          <div className="flex-1 text-sm text-slate-800 leading-snug">{text}</div>
        </div>
        {bonusLink && <div className="mt-2 pl-6">{bonusLink}</div>}
      </div>
    );
  }

  const isActive = state === 'active';

  return (
    <div
      className={[
        'rounded-xl border p-3',
        isActive ? 'bg-white border-emerald-200 shadow-sm' : 'bg-white border-slate-200',
      ].join(' ')}
    >
      <div className="text-sm text-slate-800 leading-snug">{text}</div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        {isActive ? (
          <button
            type="button"
            onClick={() => onComplete(c)}
            className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500 active:scale-95 transition-all"
          >
            {t('challenges.markDone', { defaultValue: "Hab's gemacht! ✓" })}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onAccept(c)}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
          >
            {t('challenges.tryNow', { defaultValue: 'Jetzt ausprobieren →' })}
          </button>
        )}

        {isActive ? (
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
            {t('challenges.stateAccepted', { defaultValue: 'Angenommen 🌱' })}
          </span>
        ) : c.decision === 'deferred' ? (
          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {t('challenges.stateDeferred', { defaultValue: 'Vielleicht später' })}
          </span>
        ) : null}
      </div>

      {bonusLink && <div className="mt-2">{bonusLink}</div>}
    </div>
  );
}
