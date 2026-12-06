import { useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ProjectDetail } from '../components/ProjectDetail';
import { ProjectList } from '../components/ProjectList';
import { SITE_CONFIG, type ProjectItem } from '../config/site';

interface WorkViewProps {
  selectedProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem | null) => void;
  reducedMotion: boolean;
  onHover?: () => void;
  onClickSound?: () => void;
}

export function WorkView({
  selectedProject,
  onSelectProject,
  reducedMotion,
  onHover,
  onClickSound,
}: WorkViewProps) {
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleSelect = useCallback(
    (project: ProjectItem, trigger: HTMLButtonElement) => {
      onClickSound?.();
      lastTriggerRef.current = trigger;
      onSelectProject(project);
    },
    [onClickSound, onSelectProject],
  );

  const handleClose = useCallback(() => {
    onClickSound?.();
    onSelectProject(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, [onClickSound, onSelectProject]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject, handleClose]);

  return (
    <section className="view-section view-section--panel" aria-labelledby="work-heading">
      <div className="panel-shell">
        <div className="section-header section-header--split">
          <div>
            <motion.span
              className="section-kicker"
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.4,
                ease: 'easeOut',
              }}
            >
              03 / SELECTED WORK
            </motion.span>
            <motion.h1
              id="work-heading"
              className="section-title"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.42,
                delay: reducedMotion ? 0 : 0.1,
                ease: 'easeOut',
              }}
            >
              Projects &amp;{' '}
              <em className="serif-italic section-title__accent">practice</em>
            </motion.h1>
          </div>
          <motion.p
            className="section-note"
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.36,
              delay: reducedMotion ? 0 : 0.24,
              ease: 'easeOut',
            }}
          >
            Select any project row to inspect its description and technologies.
          </motion.p>
        </div>

        <motion.div
          className="editorial-rule"
          aria-hidden="true"
          initial={reducedMotion ? false : { scaleX: 0, originX: 0 }}
          animate={{ scaleX: 1, originX: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.5,
            delay: reducedMotion ? 0 : 0.22,
            ease: 'easeOut',
          }}
        />

        <ProjectList
          projects={SITE_CONFIG.projects}
          selectedId={selectedProject?.id ?? null}
          onSelect={handleSelect}
          onHover={onHover}
          reducedMotion={reducedMotion}
        />
      </div>

      <ProjectDetail
        project={selectedProject}
        reducedMotion={reducedMotion}
        onClose={handleClose}
        onHover={onHover}
      />
    </section>
  );
}
