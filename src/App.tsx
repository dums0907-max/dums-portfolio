import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { Header } from './components/Header';
import { CharacterCanvas } from './components/CharacterCanvas';
import { MobileMenu } from './components/MobileMenu';
import { SITE_CONFIG, type ProjectItem, type ViewId } from './config/site';
import Lenis from 'lenis';
import { useHoverSound } from './hooks/useHoverSound';
import { useReducedMotionPreference } from './hooks/useReducedMotionPreference';
import { HomeView } from './sections/HomeView';
import { CommandPalette } from './components/CommandPalette';

const LaptopExperience = lazy(() => import('./components/LaptopExperience'));
const AboutView = lazy(() =>
  import('./sections/AboutView').then(({ AboutView }) => ({
    default: AboutView,
  })),
);
const ContactView = lazy(() =>
  import('./sections/ContactView').then(({ ContactView }) => ({
    default: ContactView,
  })),
);
const EducationView = lazy(() =>
  import('./sections/EducationView').then(({ EducationView }) => ({
    default: EducationView,
  })),
);
const SkillsView = lazy(() =>
  import('./sections/SkillsView').then(({ SkillsView }) => ({
    default: SkillsView,
  })),
);
const WorkView = lazy(() =>
  import('./sections/WorkView').then(({ WorkView }) => ({
    default: WorkView,
  })),
);

const VALID_VIEWS = new Set<ViewId>(
  SITE_CONFIG.navigation.map((item) => item.id),
);

function parseHashToView(hash: string): ViewId {
  const cleaned = hash.replace(/^#\/?/, '').toLowerCase() as ViewId;
  return VALID_VIEWS.has(cleaned) ? cleaned : 'home';
}

export function App() {
  const [activeView, setActiveView] = useState<ViewId>(() => {
    if (typeof window === 'undefined') return 'home';
    return parseHashToView(window.location.hash);
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [homePortraitSlot, setHomePortraitSlot] =
    useState<HTMLDivElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [easterEggMessage, setEasterEggMessage] = useState(false);
  const [is3dMode, setIs3dMode] = useState(false);
  const [homeEntrancePlayed, setHomeEntrancePlayed] = useState(false);

  const portfolioShellRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const [mainElement, setMainElement] = useState<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef(0);
  const is3dModeRef = useRef(false);
  const previousModeRef = useRef(false);
  const reducedMotion = useReducedMotionPreference();
  const sound = useHoverSound(reducedMotion);

  const setMainRef = useCallback((element: HTMLElement | null) => {
    mainRef.current = element;
    setMainElement(element);
  }, []);

  const markHomeEntranceComplete = useCallback(() => {
    setHomeEntrancePlayed(true);
  }, []);

  const navigateTo = useCallback((view: ViewId) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    setSelectedProject(null);
    scrollProgressRef.current = 0;

    const targetHash = `#${view}`;
    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    if (mainRef.current) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      }
      mainRef.current.scrollTop = 0;
    }
  }, []);

  const saveScrollProgress = useCallback(() => {
    const main = mainRef.current;
    if (!main) return;

    const scrollRange = main.scrollHeight - main.clientHeight;
    scrollProgressRef.current =
      scrollRange > 0 ? main.scrollTop / scrollRange : 0;
  }, []);

  const exit3dMode = useCallback(() => {
    saveScrollProgress();
    is3dModeRef.current = false;
    setIs3dMode(false);

    const shell = portfolioShellRef.current;
    if (shell && document.fullscreenElement === shell) {
      void document.exitFullscreen().catch((error: unknown) => {
        console.warn(
          '[Portfolio] Could not exit browser full-screen mode.',
          error,
        );
      });
    }
  }, [saveScrollProgress]);

  const enter3dMode = useCallback(() => {
    saveScrollProgress();
    is3dModeRef.current = true;
    setIs3dMode(true);

    const shell = portfolioShellRef.current;
    if (shell && typeof shell.requestFullscreen === 'function') {
      void shell.requestFullscreen().catch((error: unknown) => {
        console.warn(
          '[Portfolio] Full-screen was unavailable; keeping the in-app 3D view.',
          error,
        );
      });
    }
  }, [saveScrollProgress]);

  const toggle3dMode = useCallback(() => {
    if (is3dModeRef.current) {
      exit3dMode();
    } else {
      enter3dMode();
    }
  }, [enter3dMode, exit3dMode]);

  const pageContent = (
    <>
      <CharacterCanvas
        reducedMotion={reducedMotion}
        displayMode="screen"
        mobilePortraitTarget={homePortraitSlot}
        isHomeActive={activeView === 'home'}
        is3dMode={is3dMode}
      />

      <Header
        activeView={activeView}
        onNavigate={navigateTo}
        is3dMode={is3dMode}
        onToggle3dMode={toggle3dMode}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        soundEnabled={sound.enabled}
        onToggleSound={sound.toggle}
        onHover={sound.playHover}
        onClickSound={sound.playClick}
      />

      <main
        id="main-content"
        ref={setMainRef}
        className={`portfolio-main${activeView === 'home' ? ' is-home' : ''}`}
        tabIndex={-1}
      >
        <div className="portfolio-main__content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              className="view-frame"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.44,
                ease: 'easeOut',
              }}
            >
              <Suspense
                fallback={
                  <div className="view-section view-section--panel" role="status">
                    <div className="panel-shell">
                      <span className="section-kicker">Loading section...</span>
                    </div>
                  </div>
                }
              >
                {activeView === 'home' && (
                  <HomeView
                    onNavigate={navigateTo}
                    onPortraitSlotChange={setHomePortraitSlot}
                    reducedMotion={reducedMotion}
                    playEntrance={!homeEntrancePlayed}
                    onEntranceComplete={markHomeEntranceComplete}
                    onHover={sound.playHover}
                    onClickSound={sound.playClick}
                  />
                )}
                {activeView === 'about' && (
                  <AboutView
                    onNavigate={navigateTo}
                    reducedMotion={reducedMotion}
                    onHover={sound.playHover}
                    onClickSound={sound.playClick}
                  />
                )}
                {activeView === 'skills' && (
                  <SkillsView reducedMotion={reducedMotion} />
                )}
                {activeView === 'work' && (
                  <WorkView
                    selectedProject={selectedProject}
                    onSelectProject={setSelectedProject}
                    reducedMotion={reducedMotion}
                    onHover={sound.playHover}
                    onClickSound={sound.playClick}
                  />
                )}
                {activeView === 'education' && (
                  <EducationView
                    onNavigate={navigateTo}
                    onSelectProject={setSelectedProject}
                    reducedMotion={reducedMotion}
                    onHover={sound.playHover}
                    onClickSound={sound.playClick}
                  />
                )}
                {activeView === 'contact' && (
                  <ContactView
                    onHover={sound.playHover}
                    onClickSound={sound.playClick}
                  />
                )}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      {is3dMode && (
        <MobileMenu
          open={mobileMenuOpen}
          activeView={activeView}
          reducedMotion={reducedMotion}
          onClose={() => setMobileMenuOpen(false)}
          onNavigate={navigateTo}
          onClickSound={sound.playClick}
        />
      )}
    </>
  );

  useEffect(() => {
    const wrapper = mainElement;
    if (!wrapper || reducedMotion) return;

    const lenis = new Lenis({
      wrapper,
      content: wrapper.firstElementChild ?? wrapper,
      eventsTarget: wrapper,
      autoRaf: true,
      smoothWheel: true,
      lerp: 0.12,
      wheelMultiplier: 0.9,
      syncTouch: false,
      allowNestedScroll: true,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      if (lenisRef.current === lenis) lenisRef.current = null;
    };
  }, [mainElement, reducedMotion]);

  useEffect(() => {
    if (!mainElement) return;

    let restored = false;
    let retries = 0;
    let frame = 0;
    const restoreScroll = () => {
      if (restored || mainElement.clientWidth === 0 || mainElement.clientHeight === 0) {
        return false;
      }

      restored = true;
      const scrollRange = mainElement.scrollHeight - mainElement.clientHeight;
      const scrollTop = scrollRange * scrollProgressRef.current;
      mainElement.scrollTop = scrollTop;
      lenisRef.current?.scrollTo(scrollTop, { immediate: true });
      return true;
    };

    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(restoreScroll);
    observer?.observe(mainElement);

    const waitForLayout = () => {
      if (restoreScroll()) return;
      if (!observer && retries < 120) {
        retries += 1;
        frame = window.requestAnimationFrame(waitForLayout);
      }
    };
    frame = window.requestAnimationFrame(waitForLayout);

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [is3dMode, mainElement]);

  useEffect(() => {
    if (previousModeRef.current === is3dMode) return;
    previousModeRef.current = is3dMode;
    mainRef.current?.focus({ preventScroll: true });
  }, [is3dMode, mainElement]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (
        is3dModeRef.current &&
        document.fullscreenElement !== portfolioShellRef.current
      ) {
        saveScrollProgress();
        is3dModeRef.current = false;
        setIs3dMode(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [saveScrollProgress]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#home');
    }

    const handleHashChange = () => {
      const next = parseHashToView(window.location.hash);
      setActiveView(next);
      setMobileMenuOpen(false);
      setSelectedProject(null);
      scrollProgressRef.current = 0;
      if (mainRef.current) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        }
        mainRef.current.scrollTop = 0;
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTextInput =
        target?.matches('input, textarea, select') ||
        target?.isContentEditable;

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k' &&
        !isTextInput
      ) {
        event.preventDefault();
        setCommandPaletteOpen((open) => !open);
        return;
      }

      if (event.key !== 'Escape') return;
      if (commandPaletteOpen) {
        setCommandPaletteOpen(false);
        return;
      }
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      if (selectedProject) {
        return;
      }
      if (is3dModeRef.current) {
        event.preventDefault();
        exit3dMode();
        return;
      }
      if (activeView !== 'home') {
        navigateTo('home');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeView,
    mobileMenuOpen,
    selectedProject,
    commandPaletteOpen,
    exit3dMode,
    navigateTo,
  ]);

  useEffect(() => {
    let timer: number | null = null;
    const handleEasterEgg = () => {
      setEasterEggMessage(true);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => setEasterEggMessage(false), 2600);
    };
    window.addEventListener('jd-easter-egg', handleEasterEgg);
    return () => {
      window.removeEventListener('jd-easter-egg', handleEasterEgg);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      ref={portfolioShellRef}
      className={`portfolio-shell${is3dMode ? ' is-3d-mode' : ''}`}
    >
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div
        className={`stage-scrim${activeView === 'home' ? '' : ' is-panel-active'}`}
        aria-hidden="true"
      />

      {is3dMode ? (
        <Suspense
          fallback={
            <div className="laptop-static-layout">
              <div className="laptop-static-bezel">
                <div
                  className="laptop-screen-ui laptop-screen-ui--static laptop-screen-ui--3d"
                  data-active-view={activeView}
                >
                  {pageContent}
                </div>
              </div>
              <div className="laptop-static-base" aria-hidden="true" />
            </div>
          }
        >
          <LaptopExperience
            activeView={activeView}
            reducedMotion={reducedMotion}
            scrollRef={mainRef}
          >
            {pageContent}
          </LaptopExperience>
        </Suspense>
      ) : (
        <div className="website-layout">
          <div
            className="laptop-screen-ui laptop-screen-ui--website"
            data-active-view={activeView}
          >
            {pageContent}
          </div>
        </div>
      )}

      {!is3dMode && (
        <MobileMenu
          open={mobileMenuOpen}
          activeView={activeView}
          reducedMotion={reducedMotion}
          onClose={() => setMobileMenuOpen(false)}
          onNavigate={navigateTo}
          onClickSound={sound.playClick}
        />
      )}

      <CustomCursor reducedMotion={reducedMotion} />
      <CommandPalette
        open={commandPaletteOpen}
        reducedMotion={reducedMotion}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={navigateTo}
      />
      <AnimatePresence>
        {easterEggMessage && (
          <motion.div
            className="easter-egg-message"
            role="status"
            aria-live="polite"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2, ease: 'easeOut' }}
          >
            JD found the quiet corner.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
