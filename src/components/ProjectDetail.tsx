import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef } from 'react';
import type { ProjectItem } from '../config/site';

const ProjectPlayground = lazy(() => import('./ProjectPlaygrounds'));

interface ProjectDetailProps {
  project: ProjectItem | null;
  reducedMotion: boolean;
  onClose: () => void;
  onHover?: () => void;
}

function ProjectVisual({ project }: { project: ProjectItem }) {
  return (
    <div className="project-visual">
      <img
        src={project.image}
        alt={`Screenshot of ${project.title}`}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

export function ProjectDetail({
  project,
  reducedMotion,
  onClose,
  onHover,
}: ProjectDetailProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (project) {
      closeButtonRef.current?.focus();
    }
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="project-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-detail-title"
            className="project-detail-panel"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="project-detail-panel__header">
              <motion.span
                className="project-detail-panel__index"
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.28,
                  delay: reducedMotion ? 0 : 0.12,
                  ease: 'easeOut',
                }}
              >
                PROJECT {project.number}
              </motion.span>
              <motion.button
                ref={closeButtonRef}
                type="button"
                className="project-detail-panel__close"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.24,
                  delay: reducedMotion ? 0 : 0.08,
                }}
                onClick={onClose}
                onMouseEnter={onHover}
                aria-label={`Close ${project.title} details`}
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>Close</span>
              </motion.button>
            </div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.32,
                delay: reducedMotion ? 0 : 0.16,
                ease: 'easeOut',
              }}
            >
              <ProjectVisual project={project} />
            </motion.div>

            <div className="project-detail-panel__content">
              <motion.h2
                id="project-detail-title"
                className="project-detail-panel__title"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.32,
                  delay: reducedMotion ? 0 : 0.24,
                  ease: 'easeOut',
                }}
              >
                {project.title}
              </motion.h2>
              <motion.p
                className="project-detail-panel__desc"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.32,
                  delay: reducedMotion ? 0 : 0.32,
                  ease: 'easeOut',
                }}
              >
                {project.description}
              </motion.p>

              <motion.div
                className="project-detail-panel__section"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.32,
                  delay: reducedMotion ? 0 : 0.4,
                  ease: 'easeOut',
                }}
              >
                <h3 className="project-detail-panel__label">Technologies</h3>
                <ul className="project-detail-panel__tags">
                  {project.technologies.map((tech) => (
                    <li key={tech} className="tech-tag tech-tag--detail">
                      {tech}
                    </li>
                  ))}
                </ul>
              </motion.div>
              {(project.id === 'student-grade-management' ||
                project.id === 'inventory-management-system') && (
                <motion.div
                  className="project-detail-panel__playground"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.32,
                    delay: reducedMotion ? 0 : 0.48,
                    ease: 'easeOut',
                  }}
                >
                  <Suspense fallback={<div className="project-playground-loading">Loading demonstration...</div>}>
                    <ProjectPlayground
                      projectId={project.id}
                      reducedMotion={reducedMotion}
                    />
                  </Suspense>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
