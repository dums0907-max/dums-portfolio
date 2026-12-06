import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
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
  const [previewPointer, setPreviewPointer] = useState<{ x: number; y: number } | null>(null);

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
                  setPreviewPointer({ x: event.clientX, y: event.clientY });
                }
              }}
              onMouseMove={(event) => {
                if (!reducedMotion) {
                  setPreviewPointer({ x: event.clientX, y: event.clientY });
                }
              }}
              onMouseLeave={() => {
                setPreviewProject(null);
                setPreviewPointer(null);
              }}
              onFocus={(event) => {
                if (!reducedMotion) {
                  const rect = event.currentTarget.getBoundingClientRect();
                  setPreviewProject(project);
                  setPreviewPointer({
                    x: rect.right - 300,
                    y: rect.top + rect.height / 2,
                  });
                }
              }}
              onBlur={() => {
                setPreviewProject(null);
                setPreviewPointer(null);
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
        pointer={previewPointer}
      />
    </>
  );
}
