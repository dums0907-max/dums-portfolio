import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import type { ProjectItem } from '../config/site';

interface ProjectPreviewProps {
  project: ProjectItem | null;
  reducedMotion: boolean;
  pointer: { x: number; y: number } | null;
}

export function ProjectPreview({
  project,
  reducedMotion,
  pointer,
}: ProjectPreviewProps) {
  if (typeof document === 'undefined') return null;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const previewWidth = 276;
  const previewHeight = 188;
  const left = pointer
    ? pointer.x + 24 + previewWidth > width
      ? pointer.x - previewWidth - 24
      : pointer.x + 24
    : -previewWidth - 16;
  const top = pointer
    ? Math.min(
        Math.max(pointer.y - previewHeight * 0.45, 16),
        Math.max(16, height - previewHeight - 16),
      )
    : -previewHeight - 16;

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className={`project-preview project-preview--${project.visualMotif}`}
          role="presentation"
          aria-hidden="true"
          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.96, x: left, y: top }}
          animate={{ opacity: 1, scale: 1, x: left, y: top }}
          exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.97, x: left, y: top }}
          transition={{
            x: reducedMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 260, damping: 28, mass: 0.4 },
            y: reducedMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 260, damping: 28, mass: 0.4 },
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
