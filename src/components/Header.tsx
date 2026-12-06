import { ArrowUpRight, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { SITE_CONFIG, type ViewId } from '../config/site';

interface HeaderProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  is3dMode: boolean;
  onToggle3dMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onHover?: () => void;
  onClickSound?: () => void;
}

export function Header({
  activeView,
  onNavigate,
  mobileMenuOpen,
  onToggleMobileMenu,
  is3dMode,
  onToggle3dMode,
  soundEnabled,
  onToggleSound,
  onHover,
  onClickSound,
}: HeaderProps) {
  const logoClickCountRef = useRef(0);
  const logoResetTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (logoResetTimerRef.current !== null) {
      window.clearTimeout(logoResetTimerRef.current);
    }
  }, []);

  const handleLogoClick = () => {
    onClickSound?.();
    onNavigate('home');

    const nextClicks = logoClickCountRef.current + 1;
    logoClickCountRef.current = nextClicks;

    if (logoResetTimerRef.current !== null) {
      window.clearTimeout(logoResetTimerRef.current);
    }

    if (nextClicks >= 5) {
      logoClickCountRef.current = 0;
      window.dispatchEvent(new CustomEvent('jd-easter-egg'));
      return;
    }

    logoResetTimerRef.current = window.setTimeout(() => {
      logoClickCountRef.current = 0;
    }, 1100);
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__brand">
          <button
            type="button"
            className="brand-monogram"
            onClick={handleLogoClick}
            onMouseEnter={onHover}
            aria-label={`${SITE_CONFIG.person.shortName}, go to Home`}
          >
            <span className="brand-monogram__mark">
              {SITE_CONFIG.person.monogram}
            </span>
            <span className="brand-monogram__name">
              {SITE_CONFIG.person.shortName}
            </span>
          </button>
        </div>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <ul className="desktop-nav__list">
            {SITE_CONFIG.navigation.map((item) => {
              const isCurrent = activeView === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`desktop-nav__link${isCurrent ? ' is-active' : ''}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onMouseEnter={onHover}
                    onClick={() => {
                      onClickSound?.();
                      onNavigate(item.id);
                    }}
                  >
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="site-header__actions">
          <button
            type="button"
            className="view-mode-toggle"
            onClick={() => {
              onClickSound?.();
              onToggle3dMode();
            }}
            onMouseEnter={onHover}
            aria-pressed={is3dMode}
            aria-label={
              is3dMode
                ? 'Exit full-screen 3D laptop mode'
                : 'Enter full-screen 3D laptop mode'
            }
            title={is3dMode ? 'Exit 3D mode' : 'View in 3D laptop mode'}
          >
            <span className="view-mode-toggle__wide-label">
              {is3dMode ? 'Exit 3D' : '3D Mode'}
            </span>
            <span className="view-mode-toggle__short-label">
              {is3dMode ? 'Exit' : '3D'}
            </span>
          </button>

          <button
            type="button"
            className="sound-toggle-btn"
            onClick={onToggleSound}
            onMouseEnter={onHover}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Turn UI sound off' : 'Turn UI sound on'}
            title={soundEnabled ? 'Sound: On' : 'Sound: Off'}
          >
            {soundEnabled ? (
              <Volume2 size={15} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <VolumeX size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span className="sound-toggle-btn__label">
              {soundEnabled ? 'Sound On' : 'Sound Off'}
            </span>
          </button>

          <button
            type="button"
            className="header-cta"
            onMouseEnter={onHover}
            onClick={() => {
              onClickSound?.();
              onNavigate('contact');
            }}
          >
            <span>Let&apos;s talk</span>
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-overlay"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => {
              onClickSound?.();
              onToggleMobileMenu();
            }}
          >
            {mobileMenuOpen ? (
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
