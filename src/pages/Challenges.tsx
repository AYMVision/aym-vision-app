// src/pages/Challenges.tsx
// „Meine Challenges“ – eigene Seite mit drei Reitern (Angenommen · Offen · Gemeistert),
// nach Episode gruppiert. Erreichbar über die Kachel auf dem Profil.

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import {
  loadChallengeStatuses,
  updateChallengeDecision,
  markChallengeCompleted,
  type StoredChallengeStatus,
} from '../story-v02/runtime/storyResponseStore';
import { getEpisodeMetaByCourseId, getEpisodeMeta } from '../content/contentIndex';
import ChallengeCard from '../challenges/ChallengeCard';
import { countChallenges, defaultTab, groupForTab, type ChallengeTab } from '../challenges/challengeGroups';

type LocationState = { backTo?: string } | null;

function loadSeen(): StoredChallengeStatus[] {
  return loadChallengeStatuses().filter((c) => c.seen);
}

export default function Challenges() {
  const { t } = useTranslation(['profile', 'stories']);
  const location = useLocation();
  const backTo = (location.state as LocationState)?.backTo ?? '/profile';

  const [list, setList] = useState<StoredChallengeStatus[]>(loadSeen);
  const counts = countChallenges(list);
  const [tab, setTab] = useState<ChallengeTab>(() => defaultTab(countChallenges(loadSeen())));
  const [notice, setNotice] = useState<{ kind: 'accepted' | 'done'; text: string } | null>(null);

  function showNotice(kind: 'accepted' | 'done', text: string) {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice((n) => (n?.text === text ? null : n)), 3500);
  }

  function handleAccept(c: StoredChallengeStatus) {
    updateChallengeDecision(c.challengeId, c.courseId, 'accepted');
    setList(loadSeen());
    showNotice(
      'accepted',
      t('profile:challenges.acceptedNotice', { defaultValue: 'Angenommen 🌱 – du findest sie jetzt unter „Angenommen“.' }),
    );
  }

  function handleComplete(c: StoredChallengeStatus) {
    markChallengeCompleted(c.challengeId, c.courseId);
    setList(loadSeen());
    showNotice('done', `🎉 ${t('profile:challenges.celebrationText', { defaultValue: 'Wow, du bist großartig!' })}`);
  }

  function episodeLabel(courseId: string): string {
    const ep = getEpisodeMetaByCourseId(courseId) ?? getEpisodeMeta(courseId);
    return ep ? t(ep.titleKey, { ns: 'stories', defaultValue: courseId }) : courseId;
  }

  const groups = groupForTab(list, tab);
  const percent = counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;

  const tabs: { id: ChallengeTab; label: string; count: number }[] = [
    { id: 'active', label: t('profile:challenges.tabActive', { defaultValue: '🌱 Angenommen' }), count: counts.active },
    { id: 'open', label: t('profile:challenges.tabOpen', { defaultValue: '💡 Offen' }), count: counts.open },
    { id: 'done', label: t('profile:challenges.tabDone', { defaultValue: '✨ Gemeistert' }), count: counts.done },
  ];

  const emptyText: Record<ChallengeTab, string> = {
    active: t('profile:challenges.emptyActive', { defaultValue: 'Gerade probierst du keine Challenge aus. Schau bei „Offen“ vorbei!' }),
    open: t('profile:challenges.emptyOpen', { defaultValue: 'Keine offenen Challenges – stark!' }),
    done: t('profile:challenges.emptyDone', { defaultValue: 'Noch nichts gemeistert – du schaffst das!' }),
  };

  return (
    <Layout backPath={backTo}>
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-5">
        {/* Kopf */}
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌱</span>
            <div>
              <h1 className="text-xl font-extrabold text-emerald-900">
                {t('profile:challenges.title', { defaultValue: 'Meine Challenges' })}
              </h1>
              <p className="text-sm text-emerald-700">
                {t('profile:challenges.subtitle', { defaultValue: 'Dein Abenteuer im echten Leben' })}
              </p>
            </div>
          </div>

          {counts.total > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-xs font-semibold text-emerald-800">
                <span>
                  {t('profile:challenges.progress', {
                    defaultValue: '{{done}} von {{total}} gemeistert',
                    done: counts.done,
                    total: counts.total,
                  })}
                </span>
                <span>{percent} %</span>
              </div>
              <div className="mt-1.5 h-2.5 rounded-full bg-emerald-100 overflow-hidden">
                <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
              </div>
            </div>
          )}
        </div>

        {counts.total === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3">
            <div className="text-4xl">🎯</div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {t('profile:challenges.emptyAll', {
                defaultValue: 'Noch keine Challenges. In den Geschichten schlägt dir Amy zwischendurch kleine Aufgaben für das echte Leben vor.',
              })}
            </p>
            <Link
              to="/stories"
              className="inline-block rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500"
            >
              {t('profile:challenges.toStories', { defaultValue: 'Zu den Geschichten →' })}
            </Link>
          </div>
        ) : (
          <>
            {/* Reiter */}
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1" role="tablist">
              {tabs.map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === tb.id}
                  onClick={() => setTab(tb.id)}
                  className={[
                    'rounded-xl px-2 py-2 text-xs sm:text-sm font-bold transition',
                    tab === tb.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
                  ].join(' ')}
                >
                  {tb.label} <span className="font-semibold text-slate-400">{tb.count}</span>
                </button>
              ))}
            </div>

            {notice && (
              <div
                className={[
                  'rounded-xl border px-3 py-2 text-sm font-bold text-center',
                  notice.kind === 'done'
                    ? 'bg-emerald-100 border-emerald-200 text-emerald-800 animate-pulse'
                    : 'bg-emerald-50 border-emerald-100 text-emerald-800',
                ].join(' ')}
              >
                {notice.text}
              </div>
            )}

            {/* Gruppen */}
            {groups.length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-600">
                {emptyText[tab]}
              </p>
            ) : (
              <div className="space-y-5">
                {groups.map((g) => (
                  <section key={g.courseId} className="space-y-2">
                    <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                      🎯 {episodeLabel(g.courseId)}
                    </h2>
                    {g.items.map((c) => (
                      <ChallengeCard
                        key={`${c.courseId}:${c.challengeId}`}
                        c={c}
                        onAccept={handleAccept}
                        onComplete={handleComplete}
                      />
                    ))}
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
