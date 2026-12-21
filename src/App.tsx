import './polyfills';
import { loadMatomoIfAllowed, trackPage } from './analytics/matomo';
import StatsConsentBanner from './analytics/StatsConsentBanner';
import { createContext, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter as Router, Routes, Route, useLocation, useParams, useNavigate } from 'react-router-dom';
import { lockParentNow, isParentUnlocked } from './settings/parentLock';
import type { Location } from 'react-router-dom';

// Exposes whether a modal overlay is currently open (backgroundLocation is set).
// StoryV02 reads this to detect when a modal has just closed and scroll should be restored.
export const BackgroundLocationContext = createContext<Location | null | undefined>(undefined);

import { registerSW } from 'virtual:pwa-register';
import { ProfileProvider, useProfile } from './profile/useProfile';
import { ProfileGateScreen } from './profile/ProfileGate';
import { needsProfileGate, isExempt } from './profile/profileGateRules';
import { initSoundPlayer } from './common/soundPlayer';
import { needsMigration, migrateToMultiProfile, loadProfilesIndex } from './profile/profileIndex';
import { getActiveProfileId, setActiveProfileId } from './profile/profileStorage';
import { cleanupEducatorBypass } from './gating/educatorBypassCleanup';
import { refreshOwnership } from './shop/ownership';
import { migrateDeviceSeasonUnlocks } from './gating/profileLicense';
import { migrateLegacyConsents } from './settings/consentRecords';
import { initIdentity } from './identity/useIdentity';

initSoundPlayer();
import { RewardFxProvider } from './progress/rewardFx';
import CoinOverlay from './progress/CoinOverlay';
import RouteI18nLoader from './i18n/RouteI18nLoader';
import ScrollToHash from './common/utils.ts';
import ModalShell from './components/ModalShell';
import LandscapeOverlay from './components/LandscapeOverlay';
import PwaUpdateBanner from './components/PwaUpdateBanner';
import { clearAmicBadge } from './notifications/reminderService';
// Eager — always needed immediately
import Welcome from './pages/Welcome.tsx';
import NotFound from './pages/NotFound.tsx';

// Lazy — loaded only when the route is visited
const Stories        = lazy(() => import('./pages/Stories'));
const StoryV02Page   = lazy(() => import('./pages/StoryV02'));
const StoryEpisodeOverview = lazy(() => import('./pages/StoryEpisodeOverview'));
const About          = lazy(() => import('./pages/About'));
const Profile        = lazy(() => import('./pages/Profile'));
const AvatarPicker   = lazy(() => import('./pages/AvatarPicker'));
const StickerAlbum   = lazy(() => import('./pages/StickerAlbum'));
const AdultSettings  = lazy(() => import('./pages/AdultSettings'));
const ForParents     = lazy(() => import('./pages/ForParents'));
const Concept        = lazy(() => import('./pages/Concept'));
const Privacy        = lazy(() => import('./pages/Privacy'));
const Impressum      = lazy(() => import('./pages/Impressum'));
const Lizenzen       = lazy(() => import('./pages/Lizenzen'));
const FAQ            = lazy(() => import('./pages/FAQ'));
const Cards          = lazy(() => import('./pages/Cards'));
const CardDetail     = lazy(() => import('./pages/CardDetail'));
const Diaries        = lazy(() => import('./pages/Diaries'));
const Challenges     = lazy(() => import('./pages/Challenges'));
const DiaryBook      = lazy(() => import('./pages/DiaryBook'));
const Newspaper      = lazy(() => import('./pages/Newspaper'));
const NewspaperArticle = lazy(() => import('./pages/NewspaperArticle'));
const Lexikon          = lazy(() => import('./pages/Lexikon'));
const Onboarding       = lazy(() => import('./pages/Onboarding'));
const TransferPage     = lazy(() => import('./pages/TransferPage'));
const InstallGuide     = lazy(() => import('./pages/InstallGuide'));
const Datenschutzhinweise = lazy(() => import('./pages/Datenschutzhinweise'));
const DatenschutzKinder   = lazy(() => import('./pages/DatenschutzKinder'));
const StudioPage          = lazy(() => import('./pages/StudioPage'));
const StudioViewPage      = lazy(() => import('./pages/StudioViewPage'));
const StudioStoriesPage   = lazy(() => import('./pages/StudioStoriesPage'));
const StudioEducatorsPage = lazy(() => import('./pages/StudioEducatorsPage'));
const SeasonFinale        = lazy(() => import('./pages/SeasonFinale'));
const Zertifikat          = lazy(() => import('./pages/Zertifikat'));
const ParentSetupWizard       = lazy(() => import('./pages/ParentSetupWizard'));
const RedeemVoucher           = lazy(() => import('./shop/RedeemVoucher'));
const StaffelFreischalten     = lazy(() => import('./pages/StaffelFreischalten'));
const StripePurchaseReturn  = lazy(() => import('./shop/StripePurchaseReturn'));
const VoucherAdmin          = lazy(() => import('./pages/VoucherAdmin'));
const TommiAward            = lazy(() => import('./pages/TommiAward'));
const SpatzJury             = lazy(() => import('./pages/SpatzJury'));
const Weihnachten           = lazy(() => import('./pages/Weihnachten'));
const Presse                = lazy(() => import('./pages/Presse'));
const Trailer               = lazy(() => import('./pages/Trailer'));
const Agb                   = lazy(() => import('./pages/Agb'));
const Widerruf              = lazy(() => import('./pages/Widerruf'));
const Systemvoraussetzungen = lazy(() => import('./pages/Systemvoraussetzungen'));
const Hilfe                 = lazy(() => import('./pages/Hilfe'));
const CheckoutStaffel1      = lazy(() => import('./pages/CheckoutStaffel1'));
const FuerSchulen           = lazy(() => import('./pages/FuerSchulen'));
const SchoolSetupWizard     = lazy(() => import('./pages/SchoolSetupWizard'));
const TeacherSetupWizard    = lazy(() => import('./pages/TeacherSetupWizard'));
const FuerOrganisationen    = lazy(() => import('./pages/FuerOrganisationen'));
const Anfrage               = lazy(() => import('./pages/Anfrage'));
const TestSettings   = import.meta.env.DEV ? lazy(() => import('./pages/TestSettings')) : null;
const DevLab         = import.meta.env.DEV ? lazy(() => import('./pages/DevLab')) : null;

const queryClient = new QueryClient();

function ScrollRestorationManual() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);
  return null;
}

function StoryV02ChapterRoute() {
  const { courseId, chapterId } = useParams<{ courseId: string; chapterId: string }>();
  return <StoryV02Page key={`${courseId}/${chapterId}`} />;
}

const COURSE_NAMES: Record<string, string> = {
  's1e01': 'Episode 1',
  's1e02': 'Episode 2',
  's1e03': 'Episode 3',
  's1e04': 'Episode 4',
  's1e05': 'Episode 5',
  'sp0e01': 'Halloween Story',
};

function getMatomoPageInfo(pathname: string): { title: string; url: string } {
  const base = 'Amy Surfwing';
  const origin = window.location.origin;

  if (pathname === '/' || pathname === '/jury') return { title: `${base} – Start`, url: `${origin}/` };
  if (pathname === '/stories') return { title: `${base} – Story-Übersicht`, url: `${origin}/stories` };
  if (pathname === '/about') return { title: `${base} – Über uns`, url: `${origin}/about` };
  if (pathname === '/profile') return { title: `${base} – Profil`, url: `${origin}/profile` };
  if (pathname === '/avatar') return { title: `${base} – Avatar`, url: `${origin}/avatar` };
  if (pathname === '/album') return { title: `${base} – Sticker-Album`, url: `${origin}/album` };
  if (pathname === '/parents') return { title: `${base} – Für Eltern`, url: `${origin}/parents` };
  if (pathname === '/adult-setup') return { title: `${base} – Verwaltungsbereich einrichten`, url: `${origin}/adult-setup` };
  if (pathname === '/schule-einrichten') return { title: `${base} – Einrichtung für Schulen`, url: `${origin}/schule-einrichten` };
  if (pathname === '/lehrkraft-einrichten') return { title: `${base} – Lehrkraft-Zugang einrichten`, url: `${origin}/lehrkraft-einrichten` };
  if (pathname === '/privacy') return { title: `${base} – Datenschutz`, url: `${origin}/privacy` };
  if (pathname === '/impressum') return { title: `${base} – Impressum`, url: `${origin}/impressum` };
  if (pathname === '/quellen') return { title: `${base} – Quellen & Lizenzen`, url: `${origin}/quellen` };
  if (pathname === '/faq') return { title: `${base} – FAQ`, url: `${origin}/faq` };
  if (pathname === '/concept') return { title: `${base} – Konzept`, url: `${origin}/concept` };
  if (pathname === '/cards') return { title: `${base} – Freundebuch`, url: `${origin}/cards` };
  if (pathname === '/lexikon') return { title: `${base} – Lexikon`, url: `${origin}/lexikon` };
  if (pathname === '/newspaper') return { title: `${base} – Zeitung`, url: `${origin}/newspaper` };
  if (pathname === '/season-finale/s1') return { title: `${base} – Staffel-Finale`, url: `${origin}/season-finale/s1` };
  if (pathname === '/tommi-award') return { title: `${base} – Tommi Award`, url: `${origin}/tommi-award` };
  if (pathname === '/spatz') return { title: `${base} – Jury Goldener Spatz`, url: `${origin}/spatz` };
  if (pathname === '/presse') return { title: `${base} – Presse`, url: `${origin}/presse` };
  if (pathname === '/trailer') return { title: `${base} – Trailer`, url: `${origin}/trailer` };
  if (pathname === '/agb') return { title: `${base} – Nutzungsbedingungen`, url: `${origin}/agb` };
  if (pathname === '/widerruf') return { title: `${base} – Widerruf`, url: `${origin}/widerruf` };
  if (pathname === '/systemvoraussetzungen') return { title: `${base} – Systemvoraussetzungen`, url: `${origin}/systemvoraussetzungen` };
  if (pathname === '/hilfe') return { title: `${base} – Hilfe & Notfallkontakte`, url: `${origin}/hilfe` };
  if (pathname === '/staffel-freischalten') return { title: `${base} – Staffel 1 freischalten`, url: `${origin}/staffel-freischalten` };
  if (pathname === '/checkout/staffel-1') return { title: `${base} – Checkout Staffel 1`, url: `${origin}/checkout/staffel-1` };
  if (pathname === '/fuer-schulen') return { title: `${base} – Für Schulen`, url: `${origin}/fuer-schulen` };
  if (pathname === '/fuer-organisationen') return { title: `${base} – Für Organisationen`, url: `${origin}/fuer-organisationen` };
  if (pathname === '/anfrage') return { title: `${base} – Anfrage`, url: `${origin}/anfrage` };
  if (pathname === '/start') return { title: `${base} – Onboarding`, url: `${origin}/start` };

  if (pathname.startsWith('/stories-v02/')) {
    const parts = pathname.replace('/stories-v02/', '').split('/');
    const courseId = parts[0] ?? '';
    const chapterId = parts[1] ?? '';
    const specialMatch = courseId.match(/^sp\d+e(\d+)/);
    const episodeMatch = courseId.match(/^s\d+e(\d+)/);
    const episodeLabel = specialMatch
      ? `Special ${parseInt(specialMatch[1], 10)}`
      : episodeMatch
      ? `Episode ${parseInt(episodeMatch[1], 10)}`
      : 'Episode';
    const chapterMatch = chapterId.match(/^c(\d+)/);
    const chapterLabel = chapterMatch ? `Kapitel ${parseInt(chapterMatch[1], 10)}` : null;
    const urlEpisode = episodeLabel.toLowerCase().replace(' ', '-');
    if (chapterLabel) {
      return { title: `${base} – ${episodeLabel} / ${chapterLabel}`, url: `${origin}/stories-v02/${urlEpisode}/${chapterLabel.toLowerCase().replace(' ', '-')}` };
    }
    return { title: `${base} – ${episodeLabel}`, url: `${origin}/stories-v02/${urlEpisode}` };
  }
  if (pathname.startsWith('/newspaper/')) return { title: `${base} – Artikel`, url: `${origin}/newspaper/[artikel]` };
  if (pathname.startsWith('/cards/')) return { title: `${base} – Freundebucheintrag`, url: `${origin}/cards/[eintrag]` };
  if (pathname.startsWith('/diaries/')) return { title: `${base} – Tagebuch`, url: `${origin}/diaries/[eintrag]` };
  if (pathname.startsWith('/studio/view/')) return { title: `${base} – Studio Vorschau`, url: `${origin}/studio/view/[geteilt]` };
  if (pathname.startsWith('/studio')) return { title: `${base} – Studio`, url: `${origin}/studio` };
  if (pathname.startsWith('/transfer/')) return { title: `${base} – Spielstand übertragen`, url: `${origin}/transfer/[daten]` };
  if (pathname.startsWith('/shop/')) return { title: `${base} – Shop`, url: `${origin}/shop` };

  return { title: base, url: `${origin}/` };
}

function AppRoutes() {
  const location = useLocation();
  const state = location.state as { backgroundLocation?: Location } | null;
  const backgroundLocation = state?.backgroundLocation;

  useEffect(() => {
    const { title, url } = getMatomoPageInfo(location.pathname);
    document.title = title;
    trackPage(url, title); // sendet nur nach Einwilligung
  }, [location.pathname]);

  // Verwaltungspasswort streng: Freigabe gilt nur auf der Seite, auf der das
  // Passwort eingegeben wurde. Bei jedem Seitenwechsel wird sofort gesperrt —
  // noch vor dem Rendern der neuen Seite, damit sie nie offen angezeigt wird.
  const lastPathRef = useRef(location.pathname);
  if (lastPathRef.current !== location.pathname) {
    lastPathRef.current = location.pathname;
    lockParentNow();
  }

  // Nach 5 Minuten ohne Aktivität: Verwaltung sperren und zur Startseite
  const navigate = useNavigate();
  useEffect(() => {
    const ADMIN_IDLE_MS = 5 * 60 * 1000;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onIdle = () => {
      if (!isParentUnlocked()) return;
      lockParentNow();
      navigate('/');
    };
    const reset = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(onIdle, ADMIN_IDLE_MS);
    };
    const events = ['touchstart', 'scroll', 'click', 'keydown', 'mousemove'] as const;
    reset();
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [navigate]);

  // App-weite Profilsperre: ohne angemeldetes Profil (bei mehreren Profilen
  // oder PIN) nur die Profilauswahl zeigen. Wird erst durch eine abgeschlossene
  // Auswahl aufgehoben (nicht schon, wenn beim Anlegen kurz ein Profil aktiv ist).
  const { activeProfileId } = useProfile();
  const [gated, setGated] = useState(() => needsProfileGate(location.pathname));
  useEffect(() => {
    if (needsProfileGate(location.pathname)) setGated(true);
    else if (isExempt(location.pathname)) setGated(false);
  }, [location.pathname, activeProfileId]);

  if (gated) {
    return <ProfileGateScreen onUnlocked={() => setGated(false)} />;
  }

  return (
    <BackgroundLocationContext.Provider value={backgroundLocation ?? null}>
    <Suspense fallback={null}>
      <Routes location={backgroundLocation || location}>
        <Route path="/" element={<Welcome />} />
        <Route path="/jury" element={<Welcome />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/stories-v02/:courseId" element={<StoryEpisodeOverview />} />
        <Route path="/stories-v02/:courseId/:chapterId" element={<StoryV02ChapterRoute />} />
        <Route path="/about" element={<About />} />

        <Route path="/profile" element={<Profile />} />
        <Route path="/avatar" element={<AvatarPicker />} />
        <Route path="/album" element={<StickerAlbum />} />
        <Route path="/adult-settings" element={<AdultSettings />} />

        <Route path="/parents" element={<ForParents />} />
        <Route path="/adult-setup" element={<ParentSetupWizard />} />
        <Route path="/concept" element={<Concept />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/impressum" element={<Impressum />} />
        <Route path="/quellen" element={<Lizenzen />} />
        <Route path="/faq" element={<FAQ />} />

        <Route path="/cards" element={<Cards />} />
        <Route path="/cards/:bonusId" element={<CardDetail />} />

        <Route path="/diaries" element={<Diaries />} />
        <Route path="/diaries/:diaryId" element={<DiaryBook />} />

        <Route path="/challenges" element={<Challenges />} />

        <Route path="/newspaper" element={<Newspaper />} />
        <Route path="/newspaper/:id" element={<NewspaperArticle />} />

        <Route path="/lexikon" element={<Lexikon />} />
        <Route path="/start" element={<Onboarding />} />
        <Route path="/transfer/:data" element={<TransferPage />} />
        <Route path="/install" element={<InstallGuide />} />
        <Route path="/datenschutzhinweise" element={<Datenschutzhinweise />} />
        <Route path="/datenschutz-kinder" element={<DatenschutzKinder />} />

        <Route path="/studio" element={<StudioPage />} />
        <Route path="/studio/educators" element={<StudioEducatorsPage />} />
        <Route path="/studio/view/:encoded" element={<StudioViewPage />} />
        <Route path="/studio/stories" element={<StudioStoriesPage />} />

        <Route path="/season-finale/s1" element={<SeasonFinale />} />
        <Route path="/zertifikat" element={<Zertifikat />} />
        <Route path="/redeem-voucher" element={<RedeemVoucher />} />
        <Route path="/shop/return" element={<StripePurchaseReturn />} />
        <Route path="/voucher-admin" element={<VoucherAdmin />} />
        <Route path="/tommi-award" element={<TommiAward />} />
        <Route path="/spatz" element={<SpatzJury />} />
        <Route path="/weihnachten" element={<Weihnachten />} />
        <Route path="/presse" element={<Presse />} />
        <Route path="/trailer" element={<Trailer />} />
        <Route path="/agb" element={<Agb />} />
        <Route path="/widerruf" element={<Widerruf />} />
        <Route path="/systemvoraussetzungen" element={<Systemvoraussetzungen />} />
        <Route path="/hilfe" element={<Hilfe />} />
        <Route path="/staffel-freischalten" element={<StaffelFreischalten />} />
        <Route path="/checkout/staffel-1" element={<CheckoutStaffel1 />} />
        <Route path="/fuer-schulen" element={<FuerSchulen />} />
        <Route path="/schule-einrichten" element={<SchoolSetupWizard />} />
        <Route path="/lehrkraft-einrichten" element={<TeacherSetupWizard />} />
        <Route path="/fuer-organisationen" element={<FuerOrganisationen />} />
        <Route path="/anfrage" element={<Anfrage />} />

        {import.meta.env.DEV && TestSettings && (
          <Route path="/test-settings" element={<TestSettings />} />
        )}
        {import.meta.env.DEV && DevLab && (
          <Route path="/dev" element={<DevLab />} />
        )}

        <Route path="*" element={<NotFound />} />
      </Routes>

      {backgroundLocation && (
        <Routes location={location}>
          <Route
            path="/cards"
            element={
              <ModalShell title="Sammelkarten">
                <Cards />
              </ModalShell>
            }
          />
          <Route
            path="/cards/:bonusId"
            element={
              <ModalShell title="Sammelkarte">
                <CardDetail />
              </ModalShell>
            }
          />
          <Route
            path="/newspaper/:id"
            element={
              <ModalShell title="Schülerzeitung">
                <NewspaperArticle />
              </ModalShell>
            }
          />
          <Route
            path="/diaries/:diaryId"
            element={
              <ModalShell title="Tagebuch">
                <DiaryBook />
              </ModalShell>
            }
          />
          <Route
            path="/diaries"
            element={
              <ModalShell title="Tagebücher">
                <Diaries />
              </ModalShell>
            }
          />
        </Routes>
      )}
    </Suspense>
    </BackgroundLocationContext.Provider>
  );
}


// Einmalige Migration + Multi-Profil-Start: läuft synchron vor dem ersten Render.
if (needsMigration()) {
  migrateToMultiProfile();
}

// Single-Profil ohne aktives Profil: nach Inactivity-Logout oder erstem Start
// automatisch wiederherstellen — kein Login-Gate nötig für Einzelnutzer.
if (!getActiveProfileId()) {
  const profiles = loadProfilesIndex();
  if (profiles.length === 1) {
    setActiveProfileId(profiles[0].id);
  }
}

// Alte Schul-Lizenzen hatten „alles frei“ gesetzt → beim Start entfernen (ohne Internet).
cleanupEducatorBypass();
// Lizenzen gelten pro Profil: alte geräteweite Staffel-Vermerke in die Übergangsliste verschieben.
migrateDeviceSeasonUnlocks();
// Nachweis der Einwilligungen: bestehende Einwilligungen einmalig übernehmen (ohne Datum zu erfinden).
migrateLegacyConsents();

// Keypair laden — fire-and-forget, kein Render-Block. Danach Lizenz des aktiven
// Profils beim Server prüfen (Lizenzen gelten pro Profil).
initIdentity()
  .then((id) => (id ? refreshOwnership() : null))
  .catch(() => { /* offline: gespeicherter Stand gilt */ });

// Nutzungsstatistik (Matomo) nur nach Einwilligung laden – nie auf Schulgeräten.
loadMatomoIfAllowed();

// Beim App-Start ist die Verwaltung immer gesperrt (keine Freigabe aus einer
// früheren Sitzung übernehmen).
lockParentNow();

function App() {
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const [needRefresh, setNeedRefresh] = useState(false);

  // Badge beim App-Öffnen löschen
  useEffect(() => { clearAmicBadge() }, [])

  useEffect(() => {
    updateSWRef.current = registerSW({
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onOfflineReady() {
        console.info('[PWA] App ist jetzt offline verfügbar.');
      },
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LandscapeOverlay />
      {needRefresh && (
        <PwaUpdateBanner
          onUpdate={() => { updateSWRef.current?.(true); setNeedRefresh(false); }}
          onDismiss={() => setNeedRefresh(false)}
        />
      )}
      <ProfileProvider>
        <RewardFxProvider>
          <Router>
            <ScrollRestorationManual />
            <ScrollToHash />
            <CoinOverlay />
            <RouteI18nLoader>
              <AppRoutes />
            </RouteI18nLoader>
            <StatsConsentBanner />
          </Router>
        </RewardFxProvider>
      </ProfileProvider>
    </QueryClientProvider>
  );
}

export default App;
