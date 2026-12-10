// src/pages/StoryEpisodeOverview.tsx
// Übersicht aller Amics einer Episode — Einstiegspunkt vor dem Story-Player.

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { getEpisodeMetaByCourseId } from '../content/contentIndex';
import { formatAvailableUntil } from '../common/adventDates';
import { getPlayableEpisodeV02 } from '../story-v02/content/getPlayableEpisodeV02';
import { hasCompletedChapter, getCompletedChapterCount } from '../progress/storyProgress';
import { getHighestPlayableChapterIndex0 } from '../gating/storyGateHelpers';
import { shouldBypassAll, shouldBypassPaywall } from '../gating/entitlements';
import { isPaywallChapter } from '../gating/demoConfig';
import { shouldSkipOnboarding } from '../common/firstRun';
import { canStartNextNewChapterToday } from '../gating/gateEngine';
import type { StoryChapterV02 } from '../story-v02/types/storyTypes';
import { assetUrl } from '../common/assetUrl';
import { useProfile } from '../profile/useProfile';
import { loadProfilesIndex, verifyProfilePin } from '../profile/profileIndex';
import { isEducationMode } from '../settings/appSettings';
import { getActiveProfileId } from '../profile/profileStorage';
import AvatarLookCircle from '../components/AvatarLookCircle';
import ProfileSwitcherModal from '../components/ProfileSwitcherModal';

type Lang = 'de' | 'en';

type ChapterStatus = 'completed' | 'current' | 'time-locked' | 'available' | 'locked';

function chapterStatus(
  chapter: StoryChapterV02,
  courseId: string,
  highestPlayable: number,
  timeGateAllowed: boolean,
  bypass = false,
  paywallBypass = false,
): ChapterStatus {
  const done = hasCompletedChapter(courseId, chapter.chapterIndex0);
  if (done) return 'completed';
  if (isPaywallChapter(courseId, chapter.chapterIndex0) && !paywallBypass) {
    return 'locked';
  }
  if (chapter.chapterIndex0 <= highestPlayable) {
    if (chapter.chapterIndex0 === highestPlayable) {
      return timeGateAllowed ? 'current' : 'time-locked';
    }
    return 'available';
  }
  return bypass ? 'available' : 'locked';
}

function StatusIcon({ status }: { status: ChapterStatus }) {
  if (status === 'completed') {
    return (
      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-teal-100)] text-[var(--color-teal-700)]">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </span>
    );
  }
  if (status === 'current') {
    return (
      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-teal-600)] text-white">
        <svg className="w-4 h-4 translate-x-[1px]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    );
  }
  if (status === 'available') {
    return (
      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-500">
        <svg className="w-4 h-4 translate-x-[1px]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    );
  }
  if (status === 'time-locked') {
    return (
      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 text-amber-500">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 3" />
        </svg>
      </span>
    );
  }
  // locked
  return (
    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-400">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path strokeLinecap="round" d="M8 11V7a4 4 0 018 0v4" />
      </svg>
    </span>
  );
}

export default function StoryEpisodeOverview() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation('stories');
  const lang: Lang = (() => {
    const l = (i18n.language || 'de').split('-')[0];
    if (l === 'en') return 'en';
    if (l === 'it') return 'it';
    return 'de';
  })();

  // "Wer spielt?" — bei Mehrfachprofilen. Familien: einmal pro Session.
  // Schulmodus: bei jedem Öffnen (Kinder teilen sich ein Gerät).
  const { profile } = useProfile();
  const [showWhoPlays, setShowWhoPlays] = useState(() => {
    if (loadProfilesIndex().length <= 1) return false;
    if (isEducationMode()) return true;
    return !sessionStorage.getItem('aym_who_plays_confirmed');
  });
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [whoPin, setWhoPin] = useState('');
  const [whoPinAsk, setWhoPinAsk] = useState(false);
  const [whoPinError, setWhoPinError] = useState(false);

  // Aktuelles aktives Profil — wird bei jedem Re-render (nach reloadProfile) neu gelesen
  const activeProfileId = getActiveProfileId();
  const activeProfileMeta = loadProfilesIndex().find((p) => p.id === activeProfileId) ?? null;
  const overlayAvatarId = activeProfileMeta?.avatarBaseId ?? profile.avatarBaseId ?? 'kid_01';
  const overlayName = activeProfileMeta?.displayName ?? profile.chatName ?? 'du';

  function confirmProfile() {
    sessionStorage.setItem('aym_who_plays_confirmed', '1');
    setShowWhoPlays(false);
    setWhoPinAsk(false);
    setWhoPin('');
  }

  // "Ja" bei einem Profil mit PIN → PIN verlangen, sonst direkt bestätigen
  function handleConfirmProfile() {
    if (activeProfileMeta?.pinHash) {
      setWhoPin('');
      setWhoPinError(false);
      setWhoPinAsk(true);
      return;
    }
    confirmProfile();
  }

  async function handleWhoPinSubmit(pin: string) {
    if (!activeProfileMeta) return;
    const ok = await verifyProfilePin(activeProfileMeta.id, pin);
    if (ok) {
      confirmProfile();
    } else {
      setWhoPinError(true);
      setWhoPin('');
    }
  }

  const episodeMeta = courseId ? getEpisodeMetaByCourseId(courseId) : null;
  const [chapters, setChapters] = useState<StoryChapterV02[] | null>(null);

  useEffect(() => {
    if (!courseId) return;
    getPlayableEpisodeV02(courseId, lang)
      .then(ep => ep ?? (lang !== 'de' ? getPlayableEpisodeV02(courseId, 'de') : null))
      .then(ep => setChapters(ep?.chapters ?? []));
  }, [courseId, lang]);

  if (!shouldSkipOnboarding() && !episodeMeta?.isFreeSpecial) {
    navigate('/start', { replace: true });
    return null;
  }

  if (!courseId || !episodeMeta) {
    return (
      <Layout>
        <div className="p-6 text-slate-500">{t('overview.notFound', { defaultValue: 'Episode nicht gefunden.' })}</div>
      </Layout>
    );
  }

  const bypass = shouldBypassAll(courseId);
  const paywallBypass = bypass || shouldBypassPaywall(courseId);
  const highestPlayable = bypass
    ? getCompletedChapterCount(courseId)
    : getHighestPlayableChapterIndex0(courseId);

  const freeSpecial = episodeMeta?.isFreeSpecial ?? false;
  const timeGate = (bypass || freeSpecial)
    ? { allowed: true as const, reason: 'ok' as const, mode: 'bypass' as const }
    : canStartNextNewChapterToday();
  const timeGateAllowed = timeGate.allowed;

  const completedCount = getCompletedChapterCount(courseId);
  const totalCount = episodeMeta.chapterCount;

  // Aktueller / nächster Amic für den Haupt-CTA
  const currentChapter = chapters?.find(
    (c) => chapterStatus(c, courseId, highestPlayable, timeGateAllowed, bypass, paywallBypass) === 'current'
  ) ?? null;

  const allDone = completedCount >= totalCount;

  function handleAmicClick(chapter: StoryChapterV02) {
    const s = chapterStatus(chapter, courseId!, highestPlayable, timeGateAllowed, bypass, paywallBypass);
    if (s === 'locked' || s === 'time-locked') return;
    // paywall-locked: navigate to StoryV02 which shows the paywall card
    if (!shouldSkipOnboarding() && !episodeMeta?.isFreeSpecial) { navigate('/start'); return; }
    navigate(`/stories-v02/${courseId}/${chapter.id}`);
  }

  return (
    <Layout>
      <div className="w-full max-w-2xl px-4 sm:px-6 py-6 space-y-5">

        {/* Back */}
        <div>
          <Link
            to="/stories#story-list"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            {t('overview.back', { defaultValue: 'Alle Storys' })}
          </Link>
        </div>

        {/* Episode-Header */}
        <section className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
          <div className="relative h-70 sm:h-90 bg-slate-100">
            <img
              src={assetUrl(episodeMeta.coverImage)}
              alt={t(episodeMeta.titleKey)}
              className="w-full h-full object-cover"
              style={episodeMeta.coverObjectPosition ? { objectPosition: episodeMeta.coverObjectPosition } : undefined}
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <img
              src={assetUrl('media/ui/LABEL_AI_black_transparent.png')}
              alt=""
              aria-hidden
              className="absolute bottom-2 right-2 w-8 opacity-35 pointer-events-none select-none"
              style={{ filter: 'drop-shadow(0 0 3px white)' }}
            />
            <div className="absolute bottom-0 left-0 p-4">
              <div className="text-xs font-semibold text-white/80 mb-0.5">
                {freeSpecial
                  ? t(`episodes.${episodeMeta?.courseId}.kicker`, { defaultValue: t('overview.seasonSpecial', { defaultValue: '🎃 Halloween-Spezial' }) })
                  : t('overview.season', { defaultValue: 'Doppelklick' })}
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                {t(episodeMeta.titleKey)}
              </h1>
              {episodeMeta.availableUntil && (
                <div className="mt-1 inline-block text-[10px] font-semibold text-white/80 bg-black/30 rounded-full px-2 py-0.5">
                  Verfügbar bis {formatAvailableUntil(episodeMeta.availableUntil)}
                </div>
              )}
            </div>
          </div>

          <div className="px-4 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm text-slate-600">
                {allDone
                  ? t('overview.allDone', { defaultValue: 'Alle Amics abgeschlossen ✓' })
                  : t('overview.progress', {
                      defaultValue: '{{completed}} von {{total}} Amics',
                      completed: completedCount,
                      total: totalCount,
                    })}
              </div>
              <div className="mt-1.5 h-2 w-40 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-2 rounded-full bg-[var(--color-teal-500)] transition-all"
                  style={{ width: `${Math.round((completedCount / Math.max(1, totalCount)) * 100)}%` }}
                />
              </div>
              {episodeMeta.minAge && (
                <div className="mt-1 text-[13px] text-slate-400">ab {episodeMeta.minAge} Jahren</div>
              )}
            </div>

            {!allDone && !timeGateAllowed && !currentChapter && (
              <div className="shrink-0 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-2 py-1 text-right leading-snug">
                {timeGate.allowed === false && timeGate.reason === 'weekly_limit'
                  ? t('overview.timeLocked.weekly', { defaultValue: 'Diese Woche fertig ✨' })
                  : t('overview.timeLocked.daily', { defaultValue: 'Morgen wieder verfügbar' })}
              </div>
            )}
            {currentChapter && !allDone && (
              <button
                type="button"
                onClick={() => {
                  if (!shouldSkipOnboarding() && !episodeMeta?.isFreeSpecial) { navigate('/start'); return; }
                  navigate(`/stories-v02/${courseId}/${currentChapter.id}`);
                }}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 font-semibold bg-[var(--color-teal-600)] text-white hover:bg-[var(--color-teal-700)] transition-colors text-sm"
              >
                {completedCount > 0
                  ? t('overview.ctaContinue', { defaultValue: 'Weiterlesen →' })
                  : t('overview.ctaStart', { defaultValue: 'Starten →' })}
              </button>
            )}
          </div>
          <div className="px-4 pb-3">
            <p className="text-[11px] text-slate-400 italic">{t('fictional', { ns: 'common' })}</p>
          </div>
        </section>

        {/* Amic-Liste */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100">
          <div className="px-4 py-3">
            <h2 className="text-sm font-semibold text-[var(--color-teal-900)]">
              {t('overview.listTitle', { defaultValue: 'Deine Amics' })}
            </h2>
            {completedCount === 0 && !bypass && (
              <p className="mt-1 text-xs text-slate-400 leading-snug">
                {freeSpecial
                  ? t('overview.amicHintSpecial', { defaultValue: '🎃 Ein Amic ist ein interaktives Kapitel. Lies mit, denk mit, triff Entscheidungen. Schließe jeden Amic ab, um das nächste Kapitel freizuschalten.' })
                  : t('overview.amicHint', { defaultValue: 'Die Amics bauen aufeinander auf – schließe jedes ab, um das nächste freizuschalten.' })}
              </p>
            )}
          </div>

          {chapters === null ? (
            // Loading skeleton
            <div className="px-4 py-6 text-center text-sm text-slate-400">
              {t('overview.loading', { defaultValue: 'Lade Amics…' })}
            </div>
          ) : chapters.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-slate-400">
              {t('overview.noChapters', { defaultValue: 'Keine Amics gefunden.' })}
            </div>
          ) : (
            chapters.map((chapter) => {
              const status = chapterStatus(chapter, courseId, highestPlayable, timeGateAllowed, bypass, paywallBypass);
              const isClickable = status !== 'locked' && status !== 'time-locked';
              const isCurrent = status === 'current';
              const isTimeLocked = status === 'time-locked';

              return (
                <button
                  key={chapter.id}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => handleAmicClick(chapter)}
                  className={[
                    'w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors',
                    isClickable
                      ? 'hover:bg-slate-50 active:bg-slate-100 cursor-pointer'
                      : 'cursor-default opacity-50',
                    isCurrent ? 'bg-[var(--color-teal-50)]' : '',
                  ].join(' ')}
                >
                  {/* Nummer */}
                  <span className="shrink-0 text-xs font-bold text-slate-400 w-6 text-center">
                    {chapter.chapterIndex0 + 1}
                  </span>

                  {/* Titel + Subtitle */}
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-semibold leading-snug ${isCurrent ? 'text-[var(--color-teal-900)]' : 'text-slate-800'}`}>
                      {chapter.chapterTitle ?? `Amic ${chapter.chapterIndex0 + 1}`}
                      {chapter.chapterSubtitle && (
                        <span className="font-normal text-slate-500"> · {chapter.chapterSubtitle}</span>
                      )}
                    </div>
                    {isCurrent && (
                      <div className="text-xs text-[var(--color-teal-600)] font-medium mt-0.5">
                        {t('overview.currentLabel', { defaultValue: 'Aktuell' })}
                      </div>
                    )}
                    {isTimeLocked && (
                      <div className="text-xs text-amber-600 font-medium mt-0.5">
                        {timeGate.allowed === false && timeGate.reason === 'weekly_limit'
                          ? t('overview.timeLocked.weekly', { defaultValue: 'Diese Woche fertig ✨' })
                          : t('overview.timeLocked.daily', { defaultValue: 'Morgen wieder verfügbar' })}
                      </div>
                    )}

                  </div>

                  {/* Status-Icon */}
                  <StatusIcon status={status} />
                </button>
              );
            })
          )}
        </section>

      </div>

      {/* "Wer spielt?" — Bottom-Sheet bei Mehrfachprofilen, einmal pro Session */}
      {showWhoPlays && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40" />
          <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center">
            <div className="w-full max-w-md bg-white rounded-t-3xl px-5 pt-5 pb-10 shadow-2xl">
              <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-5" />
              <div className="text-center space-y-4">
                <AvatarLookCircle
                  avatarBaseId={overlayAvatarId}
                  size={72}
                  alt={overlayName}
                  className="mx-auto"
                />
                <div>
                  <div className="text-lg font-bold text-slate-900">
                    Spielst du als {overlayName}?
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    Tippe auf "Ja" oder wechsle dein Profil.
                  </div>
                </div>
                {whoPinAsk ? (
                  <div className="space-y-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      maxLength={4}
                      value={whoPin}
                      placeholder="PIN"
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setWhoPin(v);
                        setWhoPinError(false);
                        if (v.length === 4) void handleWhoPinSubmit(v);
                      }}
                      className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-center text-lg tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-teal-300"
                    />
                    {whoPinError && <div className="text-sm text-red-500">Falscher PIN</div>}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmProfile}
                    className="w-full rounded-2xl bg-[var(--color-teal-600)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--color-teal-700)] transition-colors"
                  >
                    Ja, los! →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSwitcher(true)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Jemand anderes
                </button>
              </div>
            </div>
          </div>
          {showSwitcher && (
            <ProfileSwitcherModal
              onClose={() => setShowSwitcher(false)}
              onSwitched={() => {
                // Profil wurde gerade (mit PIN) gewählt → nicht noch einmal fragen
                setShowSwitcher(false);
                confirmProfile();
              }}
            />
          )}
        </>
      )}
    </Layout>
  );
}
