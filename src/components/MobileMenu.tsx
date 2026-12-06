import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { SITE_CONFIG, type ViewId } from '../config/site';

interface MobileMenuProps {
  open: boolean;
  activeView: ViewId;
  reducedMotion: boolean;
  onClose: () => void;
  onNavigate: (view: ViewId) => void;
  onClickSound?: () => void;
}

export function MobileMenu({
  open,
  activeView,
  reducedMotion,
  onClose,
  onNavigate,
  onClickSound,
}: MobileMenuProps) {
  const firstLinkRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (open) {
      firstLinkRef.current?.focus();
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-navigation-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="mobile-menu-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.22 }}
        >
          <div className="mobile-menu-overlay__inner">
            <nav aria-label="Mobile navigation" className="mobile-menu-nav">
              <ul className="mobile-menu-nav__list">
                {SITE_CONFIG.navigation.map((item, idx) => {
                  const isCurrent = activeView === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        ref={idx === 0 ? firstLinkRef : undefined}
                        type="button"
                        className={`mobile-menu-nav__link${isCurrent ? ' is-active' : ''}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={() => {
                          onClickSound?.();
                          onNavigate(item.id);
                          onClose();
                        }}
                      >
                        <span className="mobile-menu-nav__index">
                          0{idx + 1}
                        </span>
                        <span className="mobile-menu-nav__text">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mobile-menu-overlay__footer">
              <a
                href={`mailto:${SITE_CONFIG.person.email}`}
                className="mobile-menu-overlay__email"
              >
                <span>{SITE_CONFIG.person.email}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <div className="mobile-menu-overlay__socials">
                {SITE_CONFIG.socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-menu-overlay__social-link"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
