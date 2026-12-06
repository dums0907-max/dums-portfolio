import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Copy, ExternalLink, Globe, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG, type ViewId } from '../config/site';

interface CommandPaletteProps {
  open: boolean;
  reducedMotion: boolean;
  onClose: () => void;
  onNavigate: (view: ViewId) => void;
}

interface PaletteCommand {
  id: string;
  label: string;
  keywords: string;
  icon: typeof Search;
  action: () => void;
}

export function CommandPalette({
  open,
  reducedMotion,
  onClose,
  onNavigate,
}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const viewCommands: PaletteCommand[] = SITE_CONFIG.navigation.map((item) => ({
    id: item.id,
    label: item.label,
    keywords: `${item.label} page navigate`,
    icon: ArrowUpRight,
    action: () => onNavigate(item.id),
  }));

  const commands: PaletteCommand[] = [
    ...viewCommands,
    {
      id: 'copy-email',
      label: 'Copy email',
      keywords: 'copy email contact',
      icon: Copy,
      action: () => {
        void navigator.clipboard?.writeText(SITE_CONFIG.person.email);
        onClose();
      },
    },
    {
      id: 'github',
      label: 'View GitHub',
      keywords: 'github code repository',
      icon: ExternalLink,
      action: () => {
        window.open(SITE_CONFIG.socialLinks.find((link) => link.id === 'github')?.url, '_blank', 'noopener,noreferrer');
        onClose();
      },
    },
    {
      id: 'facebook',
      label: 'View Facebook',
      keywords: 'facebook social',
      icon: Globe,
      action: () => {
        window.open(SITE_CONFIG.socialLinks.find((link) => link.id === 'facebook')?.url, '_blank', 'noopener,noreferrer');
        onClose();
      },
    },
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? commands.filter((command) =>
        `${command.label} ${command.keywords}`.toLowerCase().includes(normalizedQuery),
      )
    : commands;

  useEffect(() => {
    setSelectedIndex((index) => Math.min(index, Math.max(filtered.length - 1, 0)));
  }, [query, filtered.length]);

  const activate = (index: number) => {
    const command = filtered[index];
    if (!command) return;
    command.action();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.16 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="command-palette"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.18, ease: 'easeOut' }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setSelectedIndex((index) => filtered.length
                  ? (index + 1) % filtered.length
                  : 0);
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setSelectedIndex((index) => filtered.length
                  ? (index - 1 + filtered.length) % filtered.length
                  : 0);
              } else if (event.key === 'Enter') {
                event.preventDefault();
                activate(selectedIndex);
              } else if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
              }
            }}
          >
            <div className="command-palette__search">
              <Search size={17} strokeWidth={1.8} aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search commands"
                aria-label="Search commands"
                autoComplete="off"
              />
              <button type="button" onClick={onClose} aria-label="Close command palette">
                <X size={17} strokeWidth={1.8} />
              </button>
            </div>
            <ul className="command-palette__list" role="listbox">
              {filtered.map((command, index) => {
                const Icon = command.icon;
                return (
                  <li key={command.id} role="option" aria-selected={selectedIndex === index}>
                    <button
                      type="button"
                      className={selectedIndex === index ? 'is-selected' : ''}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => activate(index)}
                    >
                      <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
                      <span>{command.label}</span>
                      {selectedIndex === index && <kbd>Enter</kbd>}
                    </button>
                  </li>
                );
              })}
              {filtered.length === 0 && (
                <li className="command-palette__empty">No matching commands</li>
              )}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
