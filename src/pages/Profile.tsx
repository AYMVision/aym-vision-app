// src/pages/Profile.tsx

import { useState } from 'react';
import ProfileSwitcherModal from '../components/ProfileSwitcherModal';
import { loadProfilesIndex, setProfilePin } from '../profile/profileIndex';
import { getActiveProfileId, setActiveProfileId } from '../profile/profileStorage';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import Layout from '../components/Layout';
import { useProfile } from '../profile/useProfile';
import ProfileProgressCard from '../components/ProfileProgressCard';

import { assetUrl } from '../common/assetUrl';

import ParentGateDialog from '../components/ParentGateDialog';
import { useLongPress } from '../common/useLongPress';
import MoveHub, { MOVE_HUB_TITLE } from '../move/MoveHub';
import TransferStaleWarning from '../components/TransferStaleWarning';
import { STICKER_CATALOG } from '../progress/rewardCatalog';
import AvatarLookCircle from '../components/AvatarLookCircle';
import { THEME_META, THEME_ORDER } from '../competencies/themeMeta';
import { loadChallengeStatuses } from '../story-v02/runtime/storyResponseStore';
import { countChallenges } from '../challenges/challengeGroups';
import ActiveChallengeBanner from '../challenges/ActiveChallengeBanner';
import BlockchainCertCard from '../shop/BlockchainCertCard';
import { useIdentity } from '../identity/useIdentity';
import { isEducationMode } from '../settings/appSettings';

function AppRatingCard({ source }: { source: string }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);

  function handleSubmit() {
    if (selected === null) return;
    setSubmitted(true);
    localStorage.setItem('app_rating_general', String(selected));
    const _paq = (window as any)._paq;
    if (_paq) _paq.push(['trackEvent', 'App Rating', source, String(selected)]);
  }

  return (
    <div className="mt-4 p-4 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <img src={assetUrl('media/story/characters/amy-256.webp')} alt="Amy"
          className="w-7 h-7 rounded-full object-cover object-top border-2 border-violet-200 flex-shrink-0" />
        <span className="text-sm font-extrabold text-violet-900">Amy fragt:</span>
      </div>
      {submitted ? (
        <p className="text-sm text-violet-800 font-semibold text-center">
          {(selected ?? 0) >= 4 ? '⭐ Danke! Das freut uns sehr!' : '💬 Danke für deine ehrliche Meinung!'}
        </p>
      ) : (
        <>
          <p className="text-sm text-violet-800 font-semibold mb-3">Wie gefällt dir Amy Surfwing?</p>
          <div className="flex gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setSelected(star)}
                className="text-3xl transition-transform active:scale-90 hover:scale-110"
                aria-label={`${star} Sterne`}
              >
                {star <= (hovered ?? selected ?? 0) ? '⭐' : '☆'}
              </button>
            ))}
          </div>
          {selected !== null && (
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white text-sm font-bold py-2 transition-all"
            >
              Bewertung absenden
            </button>
          )}
        </>
      )}
    </div>
  );
}

// ✅ typed location state (kein any)
type ProfileLocationState = {
  backTo?: string;
};

export default function Profile() {
  const { t } = useTranslation(['profile', 'themes']);
  const challengeCounts = countChallenges(loadChallengeStatuses());
  const { profile, updateProfile, reloadProfile } = useProfile();

  const navigate = useNavigate();
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [pinPhase, setPinPhase] = useState<'idle' | 'enter' | 'confirm'>('idle');
  const [kidPin, setKidPin] = useState('');
  const [kidPinFirst, setKidPinFirst] = useState('');
  const [kidPinMismatch, setKidPinMismatch] = useState(false);
  const profiles = loadProfilesIndex();
  const activeProfileId = getActiveProfileId();
  const activeProfile = profiles.find((p) => p.id === activeProfileId);


  const lp = useLongPress(() => setParentGateOpen(true), 1200);

  const location = useLocation();
  const state = (location.state ?? null) as ProfileLocationState | null;
  const backTo = state?.backTo ?? '/stories';

  const coins = profile.wallet?.coins ?? 0;
  const coinHint =
    coins >= 50
      ? 'Amy ist beeindruckt. Was g\u00f6nnst du dir?'
      : coins >= 25
      ? 'M\u00f6chtest du schon etwas? Schau mal bei Belohnungen vorbei.'
      : coins > 0
      ? 'Noch ein paar bis zum ersten neuen Look.'
      : null;

  const earnedStickersAt = profile.progress?.earnedStickersAt ?? {};
  const TWENTY_FOUR_H = 24 * 60 * 60 * 1000;
  const newStickers = STICKER_CATALOG.filter(
    (s) => earnedStickersAt[s.id] && Date.now() - earnedStickersAt[s.id] < TWENTY_FOUR_H
  );

  const themePoints = profile.progress?.themePoints ?? {};
  const activeThemes = THEME_ORDER
    .map((id) => ({ meta: THEME_META[id], points: themePoints[id] ?? 0 }))
    .filter((entry) => entry.points > 0)
    .sort((a, b) => b.points - a.points);

  return (
    <Layout hideFooter backPath={backTo}>
      <div className="w-full max-w-5xl mx-auto px-4 py-8">
        {/* Page-Topbar */}
        <div className="mt-2 mb-2">
          <h1 className="text-2xl font-bold text-anthracite-950">
            {t('title')}
          </h1>
        </div>

        {/* Amy-Begrüßung — schlanker Streifen über dem Grid */}
        <div className="mb-4 flex items-center gap-2.5 px-1">
          <img
            src={assetUrl('media/story/characters/amy-256.webp')}
            alt="Amy"
            className="w-8 h-8 rounded-full object-cover object-top flex-shrink-0 border-2 border-teal-100"
          />
          <span className="text-sm font-semibold text-[var(--color-teal-700)]">
            {profile.chatName?.trim()
              ? `Hallo ${profile.chatName.trim()}! Sch\u00f6n, dass du reinschaust.`
              : 'Hallo! Sch\u00f6n, dass du reinschaust.'}
          </span>
        </div>

        {/* Top: 4 Kästen */}
        <div className="grid gap-4 lg:grid-cols-2 items-stretch">
          {/* Kasten 1: Avatar + Coins */}
          <div className="p-4 rounded-2xl border border-black/5 bg-white shadow-sm h-full">
            {/* Oben: Avatar links, Name + Coins rechts */}
            <div className="flex items-start gap-4 mb-3">
              <div className="flex-shrink-0">
                <Link
                  to="/avatar"
                  state={{ backTo: '/profile' }}
                  className="w-36 h-36 rounded-full border border-slate-200 bg-white overflow-hidden flex items-center justify-center hover:opacity-80 transition-opacity"
                >
                  <AvatarLookCircle
                    avatarBaseId={profile.avatarBaseId}
                    equipment={profile.equipment}
                    size={144}
                  />
                </Link>
              </div>

              <div className="flex-1 min-w-0">
                {/* Name field */}
                <div className="mb-3">
                  <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wide mb-1">
                    Wie soll Amy dich nennen?
                  </div>
                  <input
                    value={profile.chatName ?? ''}
                    onChange={(e) =>
                      updateProfile((prev) => ({
                        ...prev,
                        chatName: e.target.value,
                        updatedAt: Date.now(),
                      }))
                    }
                    placeholder={t('name.placeholder')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-base font-extrabold text-slate-900 outline-none focus:ring-2 focus:ring-[var(--color-teal-200)] placeholder:text-slate-300"
                  />
                </div>

                {/* Coins */}
                <Link
                  to="/avatar"
                  state={{ backTo: '/profile', initialTab: 'shop' }}
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <img
                    src={assetUrl('media/story/ui/coin-128.webp')}
                    alt=""
                    className="w-10 h-10"
                    loading="lazy"
                  />
                  <div>
                    <div className="text-2xl font-extrabold leading-none">{coins}</div>
                    {coinHint && (
                      <div className="text-[10px] text-slate-500 leading-tight mt-0.5">{coinHint}</div>
                    )}
                  </div>
                </Link>
              </div>
            </div>

            {/* Unten (volle Kartenbreite): 2 Buttons + Sound */}
            <div className="grid grid-cols-2 gap-2 mb-2">
              <Link
                to="/avatar"
                state={{ backTo: '/profile', initialTab: 'items' }}
                className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 bg-violet-50 border border-violet-100 hover:bg-violet-100 active:scale-[0.97] transition-all"
              >
                <span className="text-base leading-none">🎒</span>
                <span className="text-xs font-bold text-violet-700">Meine Sachen</span>
              </Link>
              <Link
                to="/avatar"
                state={{ backTo: '/profile', initialTab: 'shop' }}
                className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 active:scale-[0.97] transition-all"
              >
                <span className="text-base leading-none">✨</span>
                <span className="text-xs font-bold text-emerald-700">Belohnungen</span>
              </Link>
            </div>
            <button
              type="button"
              onClick={() =>
                updateProfile((prev) => ({
                  ...prev,
                  soundEnabled: prev.soundEnabled === false ? true : false,
                  updatedAt: Date.now(),
                }))
              }
              className="inline-flex items-center justify-center gap-2 w-full rounded-xl px-3 py-2 text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors"
              aria-label={profile.soundEnabled === false ? t('sound.enable') : t('sound.disable')}
            >
              <span>{profile.soundEnabled === false ? '🔕' : '🔔'}</span>
              <span>{profile.soundEnabled === false ? t('sound.off') : t('sound.on')}</span>
            </button>
          </div>

          {/* Kasten 2: Fortschritt */}
          <div className="p-4 rounded-2xl border border-black/5 bg-white shadow-sm h-full">
            <ProfileProgressCard noCard />
          </div>

        </div>

        {/* Amy Surfwing Bewertung — erscheint ab 2 abgeschlossenen Kapiteln, einmalig; nicht im Bildungseinrichtungsmodus */}
        {(() => {
          const amicsRead = Object.keys(profile.progress?.completedChapters ?? {}).length;
          const alreadyRated = !!localStorage.getItem('app_rating_general');
          if (amicsRead < 2 || alreadyRated || isEducationMode()) return null;
          return (
            <AppRatingCard source="profile" />
          );
        })()}

        {/* Stats-Kachel */}
        {(() => {
          const recentPlayDates = profile.progress?.weeklyStreak?.recentPlayDates ?? [];
          const daysInLast7 = recentPlayDates.length;
          const daysPlayed = profile.progress?.activity?.totalPlayedDays ?? 0;
          const amicsRead = Object.keys(profile.progress?.completedChapters ?? {}).length;
          const totalEarned = profile.wallet?.totalEarned ?? 0;
          if (daysPlayed === 0 && amicsRead === 0) return null;
          return (
            <div className="mt-4 p-4 rounded-2xl border border-black/5 bg-white shadow-sm">
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-xl">🔥</span>
                  <span className="text-2xl font-extrabold text-slate-900 leading-none">{daysInLast7}<span className="text-base font-semibold text-slate-400">/7</span></span>
                  <span className="text-[11px] text-slate-500 leading-tight mt-0.5">Tage diese Woche</span>
                </div>
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-xl">📖</span>
                  <span className="text-2xl font-extrabold text-slate-900 leading-none">{amicsRead}</span>
                  <span className="text-[11px] text-slate-500 leading-tight mt-0.5">Amics gelesen</span>
                </div>
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-xl">📅</span>
                  <span className="text-2xl font-extrabold text-slate-900 leading-none">{daysPlayed}</span>
                  <span className="text-[11px] text-slate-500 leading-tight mt-0.5">Tage gespielt</span>
                </div>
                <div className="flex flex-col items-center gap-0.5">
                  <img src={assetUrl('media/story/ui/coin-128.webp')} alt="" className="w-6 h-6" />
                  <span className="text-2xl font-extrabold text-slate-900 leading-none">{totalEarned}</span>
                  <span className="text-[11px] text-slate-500 leading-tight mt-0.5">Coins erspielt</span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Neue Sticker — direkt unter den Top-Kästen, prominent */}
        {newStickers.length > 0 && (
          <div className="mt-4 p-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-yellow-50 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <img
                  src={assetUrl('media/story/characters/amy-256.webp')}
                  alt="Amy"
                  className="w-7 h-7 rounded-full object-cover object-top flex-shrink-0 border-2 border-amber-200"
                />
                <div className="text-sm font-extrabold text-amber-900">
                  Amy hat etwas für dich:
                </div>
              </div>
              <Link
                to="/album"
                state={{ backTo: '/profile' }}
                className="text-xs font-semibold text-amber-700 hover:text-amber-900"
              >
                {t('rewards.open')}
              </Link>
            </div>

            {/* ≤2: side by side centered; ≥3: horizontal scroll */}
            <div className={newStickers.length <= 2
              ? 'flex justify-center gap-8'
              : 'flex gap-4 overflow-x-auto pb-1'
            }>
              {newStickers.map((s) => (
                <div key={s.id} className="flex flex-col items-center gap2 flex-shrink-0">
                  <img
                    src={assetUrl(s.image)}
                    alt={s.title ?? ''}
                    className={newStickers.length === 1 ? 'w-40 h-40 object-contain' : 'w-24 h-24 object-contain'}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = assetUrl('media/stickers/placeholder-512.webp');
                    }}
                  />
                  <div className="text-xs font-semibold text-amber-900 text-center max-w-[110px] leading-tight">
                    {s.title ?? s.titleKey}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Blockchain-Zertifikat-Karte */}
        <BlockchainCertCard />

        {/* Erinnerung an die angenommene Challenge */}
        <ActiveChallengeBanner />

        {/* Story-Welt — volle Breite unter den beiden Kästen */}
        <div className="mt-4 p-4 rounded-2xl border border-black/5 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div>
              <div className="text-sm font-semibold text-anthracite-900">
                {t('bonus.hub.title')}
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                {t('bonus.hub.subtitle')}
              </p>
            </div>
          </div>

          {/* Bonus-Kacheln */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Link
              to="/album"
              state={{ backTo: '/profile' }}
              className="rounded-2xl border border-black/5 bg-gradient-to-br from-yellow-50 via-white to-orange-50 p-4 hover:shadow-md transition"
              aria-label={t('album.aria')}
            >
              <div className="text-3xl">⭐</div>
              <div className="mt-2 text-sm font-extrabold text-slate-900 leading-tight">
                {t('album.title')}
              </div>
            </Link>

            <Link
              to="/challenges"
              state={{ backTo: '/profile' }}
              className="rounded-2xl border border-black/5 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 hover:shadow-md transition"
              aria-label={t('challenges.title', { defaultValue: 'Meine Challenges' })}
            >
              <div className="text-3xl">🌱</div>
              <div className="mt-2 text-sm font-extrabold text-slate-900 leading-tight">
                {t('challenges.title', { defaultValue: 'Meine Challenges' })}
              </div>
              {challengeCounts.total > 0 && (
                <div className="mt-1 text-[11px] font-semibold text-emerald-700">
                  {t('challenges.tileSummary', {
                    defaultValue: '{{active}} angenommen · {{done}} ✨',
                    active: challengeCounts.active,
                    done: challengeCounts.done,
                  })}
                </div>
              )}
            </Link>

            <Link
              to="/newspaper"
              state={{ backTo: '/profile' }}
              className="rounded-2xl border border-black/5 bg-gradient-to-br from-sky-50 via-white to-violet-50 p-4 hover:shadow-md transition"
              aria-label={t('bonus.hub.newspaper.aria')}
            >
              <div className="text-3xl">📰</div>
              <div className="mt-2 text-sm font-extrabold text-slate-900 leading-tight">
                {t('bonus.hub.newspaper.title')}
              </div>
            </Link>

            <Link
              to="/diaries"
              state={{ backTo: '/profile' }}
              className="rounded-2xl border border-black/5 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-4 hover:shadow-md transition"
              aria-label={t('bonus.hub.diaries.aria')}
            >
              <div className="text-3xl">📔</div>
              <div className="mt-2 text-sm font-extrabold text-slate-900 leading-tight">
                {t('bonus.hub.diaries.title')}
              </div>
            </Link>

            <Link
              to="/cards"
              state={{ backTo: '/profile' }}
              className="rounded-2xl border border-black/5 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-4 hover:shadow-md transition"
              aria-label={t('bonus.hub.cards.aria')}
            >
              <div className="text-3xl">🎴</div>
              <div className="mt-2 text-sm font-extrabold text-slate-900 leading-tight">
                {t('bonus.hub.cards.title')}
              </div>
            </Link>

            <Link
              to="/lexikon"
              state={{ backTo: '/profile' }}
              className="rounded-2xl border border-black/5 bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-4 hover:shadow-md transition"
              aria-label={t('bonus.hub.lexikon.aria')}
            >
              <div className="text-3xl">📚</div>
              <div className="mt-2 text-sm font-extrabold text-slate-900 leading-tight">
                {t('bonus.hub.lexikon.title')}
              </div>
            </Link>

          </div>
        </div>



        {/* Transfer stale warning (only in PWA mode when link is old) */}
        <div className="mt-4">
          <TransferStaleWarning />
        </div>

        {/* 💾 Spielstand sichern & umziehen – im Schulmodus nur im Verwaltungsbereich */}
        {!isEducationMode() && (
          <details className="mt-0 group rounded-2xl border border-slate-200 bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 select-none">
              <div>
                <div className="text-sm font-semibold text-slate-900">{MOVE_HUB_TITLE}</div>
                <div className="text-xs text-slate-500">Für ein neues Gerät oder die App auf dem Home-Bildschirm</div>
              </div>
              <span className="text-slate-400 text-sm group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="border-t border-slate-100 px-5 py-5">
              <MoveHub variant="profile" />
            </div>
          </details>
        )}

        {/* Profil wechseln */}
        {profiles.length > 0 && (
          <div className="mt-2 rounded-2xl border border-slate-100 bg-white shadow-sm px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AvatarLookCircle
                  avatarBaseId={activeProfile?.avatarBaseId ?? profile.avatarBaseId ?? 'kid_01'}
                  size={40}
                  alt={activeProfile?.displayName ?? ''}
                  className="flex-shrink-0 border-2 border-slate-100"
                />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {activeProfile?.displayName || profile.chatName || 'Mein Profil'}
                  </div>
                  {profiles.length > 1 && (
                    <div className="text-xs text-slate-400">{profiles.length} Profile auf diesem Gerät</div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSwitcherOpen(true)}
                className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                {profiles.length > 1 ? 'Wechseln' : '+ Profil'}
              </button>
            </div>
          </div>
        )}

        {switcherOpen && (
          <ProfileSwitcherModal
            onClose={() => setSwitcherOpen(false)}
            onSwitched={() => setSwitcherOpen(false)}
          />
        )}

        {/* PIN-Karte */}
        <div className="mt-2 rounded-2xl border border-slate-100 bg-white shadow-sm px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">{activeProfile?.pinHash ? '🔒' : '🔑'}</span>
              <div>
                <div className="text-sm font-semibold text-slate-900">{t('pinSetup.profileTitle')}</div>
                <div className="text-xs text-slate-400">
                  {activeProfile?.pinHash ? t('pinSetup.profileActive') : t('pinSetup.profileNone')}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { setKidPin(''); setKidPinFirst(''); setKidPinMismatch(false); setPinPhase('enter'); }}
              className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
            >
              {activeProfile?.pinHash ? t('pinSetup.profileCtaChange') : t('pinSetup.profileCta')}
            </button>
          </div>
        </div>

        {/* PIN-Setup-Modal */}
        {pinPhase !== 'idle' && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={() => setPinPhase('idle')} />
            <div className="relative w-full max-w-md bg-white rounded-t-3xl px-5 pt-5 pb-10 shadow-2xl">
              <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-5" />
              <div className="text-center space-y-5">
                <div>
                  <div className="text-lg font-bold text-slate-900">
                    {pinPhase === 'confirm' ? t('pinSetup.confirmTitle') : t('pinSetup.enterTitle')}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    {pinPhase === 'confirm' ? t('pinSetup.confirmSubtitle') : t('pinSetup.enterSubtitle')}
                  </div>
                </div>

                <div className="flex gap-3 justify-center">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-4 h-4 rounded-full border-2 transition-colors ${
                        kidPin.length > i
                          ? kidPinMismatch ? 'bg-red-400 border-red-400' : 'bg-violet-500 border-violet-500'
                          : 'border-slate-300 bg-white'
                      }`}
                    />
                  ))}
                </div>
                {kidPinMismatch && <div className="text-sm text-red-500">{t('pinSetup.mismatch')}</div>}

                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        if (kidPin.length >= 4) return;
                        const next = kidPin + String(n);
                        setKidPin(next);
                        setKidPinMismatch(false);
                        if (next.length === 4) {
                          if (pinPhase === 'enter') {
                            setTimeout(() => { setKidPinFirst(next); setKidPin(''); setPinPhase('confirm'); }, 150);
                          } else {
                            setTimeout(async () => {
                              if (next === kidPinFirst) {
                                if (activeProfileId) await setProfilePin(activeProfileId, next);
                                setPinPhase('idle');
                              } else {
                                setKidPinMismatch(true);
                                setKidPin('');
                                setPinPhase('enter');
                                setKidPinFirst('');
                              }
                            }, 150);
                          }
                        }
                      }}
                      className="h-12 rounded-xl bg-slate-50 border border-slate-200 text-lg font-semibold text-slate-800 hover:bg-slate-100 active:scale-95 transition-transform"
                    >
                      {n}
                    </button>
                  ))}
                  <div />
                  <button
                    type="button"
                    onClick={() => {
                      if (kidPin.length >= 4) return;
                      const next = kidPin + '0';
                      setKidPin(next);
                      setKidPinMismatch(false);
                      if (next.length === 4) {
                        if (pinPhase === 'enter') {
                          setTimeout(() => { setKidPinFirst(next); setKidPin(''); setPinPhase('confirm'); }, 150);
                        } else {
                          setTimeout(async () => {
                            if (next === kidPinFirst) {
                              if (activeProfileId) await setProfilePin(activeProfileId, next);
                              setPinPhase('idle');
                            } else {
                              setKidPinMismatch(true);
                              setKidPin('');
                              setPinPhase('enter');
                              setKidPinFirst('');
                            }
                          }, 150);
                        }
                      }
                    }}
                    className="h-12 rounded-xl bg-slate-50 border border-slate-200 text-lg font-semibold text-slate-800 hover:bg-slate-100 active:scale-95 transition-transform"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => { setKidPin((p) => p.slice(0, -1)); setKidPinMismatch(false); }}
                    className="h-12 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100 active:scale-95 transition-transform"
                  >
                    ⌫
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPinPhase('idle')}
                  className="text-sm text-slate-400 hover:text-slate-600"
                >
                  {t('back')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Abmelden — nur bei mehreren Profilen oder gesetztem PIN */}
        {(profiles.length > 1 || !!activeProfile?.pinHash) && (
          <button
            type="button"
            onClick={() => {
              setActiveProfileId(null);
              reloadProfile();
              navigate('/');
            }}
            className="mt-2 w-full flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
          >
            <span>🚪</span>
            <span>Abmelden</span>
          </button>
        )}

        <p className="text-center text-xs text-slate-400 mt-4">
          <Link to="/datenschutz-kinder" className="underline hover:text-slate-600">
            Datenschutz – für Kinder erklärt
          </Link>
        </p>

        {/* Hidden entry (kid-safe, low attention) */}
        <div
          className="mt-6 text-center text-xs text-slate-400 select-none touch-manipulation"
          {...lp}
          role="button"
          tabIndex={0}
          aria-label={t('adult.hiddenAria')}
          style={{
            WebkitUserSelect: 'none',
            userSelect: 'none',
            WebkitTouchCallout: 'none',
          }}
        >
        </div>

      </div>
    </Layout>
  );
}
