import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCallback, useRef, useState } from 'react';
import type { ProjectItem } from '../config/site';
import { ProjectPreview } from './ProjectPreview';

interface ProjectListProps {
  projects: readonly ProjectItem[];
  selectedId: string | null;
  onSelect: (project: ProjectItem, trigger: HTMLButtonElement) => void;
  onHover?: () => void;
  reducedMotion: boolean;
}

export function ProjectList({
  projects,
  selectedId,
  onSelect,
  onHover,
  reducedMotion,
}: ProjectListProps) {
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);
  const previewElementRef = useRef<HTMLDivElement | null>(null);
  const previewPositionRef = useRef({ x: -292, y: -204 });

  const updatePreviewPosition = useCallback(
    (x: number, y: number) => {
      const previewWidth = 276;
      const previewHeight = 188;
      const left =
        x + 24 + previewWidth > window.innerWidth
          ? x - previewWidth - 24
          : x + 24;
      const top = Math.min(
        Math.max(y - previewHeight * 0.45, 16),
        Math.max(16, window.innerHeight - previewHeight - 16),
      );
      previewPositionRef.current = { x: left, y: top };
      previewElementRef.current?.style.setProperty('translate', `${left}px ${top}px`);
    },
    [],
  );

  const setPreviewElement = useCallback((element: HTMLDivElement | null) => {
    previewElementRef.current = element;
    if (element) {
      const { x, y } = previewPositionRef.current;
      element.style.setProperty('translate', `${x}px ${y}px`);
    }
  }, []);

  const handlePreviewFocus = useCallback(
    (trigger: HTMLButtonElement, project: ProjectItem) => {
      if (reducedMotion) return;
      const rect = trigger.getBoundingClientRect();
      setPreviewProject(project);
      updatePreviewPosition(rect.right - 300, rect.top + rect.height / 2);
    },
    [reducedMotion, updatePreviewPosition],
  );

  return (
    <>
      <ul className="project-list">
      {projects.map((project, index) => {
        const isSelected = selectedId === project.id;
        return (
          <motion.li
            key={project.id}
            className="project-list__item"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.42,
              delay: reducedMotion ? 0 : 0.34 + index * 0.1,
              ease: 'easeOut',
            }}
          >
            <motion.button
              type="button"
              className={`project-row${isSelected ? ' is-selected' : ''}`}
              initial={false}
              variants={{
                idle: {},
                hover: {},
              }}
              whileHover={reducedMotion ? undefined : 'hover'}
              whileTap={reducedMotion ? undefined : { scale: 0.995 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              onClick={(event) => onSelect(project, event.currentTarget)}
              onMouseEnter={(event) => {
                onHover?.();
                if (!reducedMotion) {
                  setPreviewProject(project);
                  updatePreviewPosition(event.clientX, event.clientY);
                }
              }}
              onMouseMove={(event) => {
                if (!reducedMotion) {
                  updatePreviewPosition(event.clientX, event.clientY);
                }
              }}
              onMouseLeave={() => {
                setPreviewProject(null);
              }}
              onFocus={(event) => {
                handlePreviewFocus(event.currentTarget, project);
              }}
              onBlur={() => {
                setPreviewProject(null);
              }}
              aria-haspopup="dialog"
              aria-expanded={isSelected}
              data-cursor="project"
            >
              <span className="project-row__num">{project.number}</span>
              <span className="project-row__body">
                <motion.span
                  className="project-row__title"
                  variants={{
                    hover: { x: 4 },
                  }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  {project.title}
                </motion.span>
                <span className="project-row__summary">{project.description}</span>
              </span>
              <span className="project-row__meta">
                <span className="project-row__tags">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="tech-tag">
                      {tech}
                    </span>
                  ))}
                </span>
                <motion.span
                  className="project-row__action"
                  aria-hidden="true"
                  variants={{
                    hover: { x: 3 },
                  }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  <span>Inspect</span>
                  <ArrowUpRight size={15} strokeWidth={1.8} />
                </motion.span>
              </span>
            </motion.button>
          </motion.li>
        );
      })}
      </ul>
      <ProjectPreview
        project={previewProject}
        reducedMotion={reducedMotion}
        previewRef={setPreviewElement}
      />
    </>
  );
}
