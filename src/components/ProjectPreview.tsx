import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import type { Ref } from 'react';
import type { ProjectItem } from '../config/site';

interface ProjectPreviewProps {
  project: ProjectItem | null;
  reducedMotion: boolean;
  previewRef: Ref<HTMLDivElement>;
}

export function ProjectPreview({
  project,
  reducedMotion,
  previewRef,
}: ProjectPreviewProps) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          ref={previewRef}
          className={`project-preview project-preview--${project.visualMotif}`}
          role="presentation"
          aria-hidden="true"
          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.97 }}
          transition={{
            opacity: { duration: reducedMotion ? 0.01 : 0.18, ease: 'easeOut' },
            scale: { duration: reducedMotion ? 0.01 : 0.18, ease: 'easeOut' },
          }}
        >
          <div className="project-preview__topline">
            <span>{project.number}</span>
            <span>Preview</span>
          </div>
          <div className="project-preview__canvas">
            <img
              className="project-preview__image"
              src={project.image}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
          <p>{project.title}</p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
