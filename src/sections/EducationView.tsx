import {
  ArrowRight,
  Award,
  Braces,
  ChevronDown,
  Code2,
  Database,
  Network,
  BookOpen,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import {
  SITE_CONFIG,
  type AchievementEntry,
  type ProjectItem,
  type ViewId,
} from '../config/site';

const highlightIcons: Record<string, LucideIcon> = {
  'web-development': Code2,
  'programming-fundamentals': Braces,
  'database-concepts': Database,
  'networking-fundamentals': Network,
};

interface EducationViewProps {
  onNavigate: (view: ViewId) => void;
  onSelectProject: (project: ProjectItem) => void;
  reducedMotion: boolean;
  onHover?: () => void;
  onClickSound?: () => void;
}

function AchievementCard({
  achievement,
  reducedMotion,
}: {
  achievement: AchievementEntry;
  reducedMotion: boolean;
}) {
  return (
    <motion.article
      className="education-achievement"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      transition={{ duration: reducedMotion ? 0 : 0.28, ease: 'easeOut' }}
    >
      {achievement.image && (
        <div className="education-achievement__image">
          <img
            src={achievement.image}
            alt={`${achievement.title} certificate or award`}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <span className="education-achievement__type">
        <Award size={14} aria-hidden="true" />
        {achievement.type}
      </span>
      <h3>{achievement.title}</h3>
      <p className="education-achievement__issuer">
        {achievement.institution} <span aria-hidden="true">·</span> {achievement.date}
      </p>
      <p className="education-achievement__description">{achievement.description}</p>
      {achievement.credentialUrl && (
        <a
          className="education-achievement__link"
          href={achievement.credentialUrl}
          target="_blank"
          rel="noreferrer"
        >
          View credential <ArrowRight size={14} aria-hidden="true" />
        </a>
      )}
    </motion.article>
  );
}

export function EducationView({
  onNavigate,
  onSelectProject,
  reducedMotion,
  onHover,
  onClickSound,
}: EducationViewProps) {
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [selectedHighlight, setSelectedHighlight] = useState<string | null>(null);
  const immediate = reducedMotion;
  const selectedLearningHighlight = SITE_CONFIG.learningHighlights.find(
    (highlight) => highlight.id === selectedHighlight,
  );

  const handleProjectSelect = (project: ProjectItem) => {
    onClickSound?.();
    onNavigate('work');
    onSelectProject(project);
  };

  return (
    <section
      className="view-section view-section--panel education-view"
      aria-labelledby="education-heading"
    >
      <div className="panel-shell">
        <div className="section-header education-hero">
          <motion.span
            className="section-kicker"
            initial={immediate ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: immediate ? 0 : 0.36, ease: 'easeOut' }}
          >
            04 / EDUCATION
          </motion.span>
          <motion.h1
            id="education-heading"
            className="section-title"
            initial={immediate ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: immediate ? 0 : 0.42,
              delay: immediate ? 0 : 0.08,
              ease: 'easeOut',
            }}
          >
            Learning with purpose.{' '}
            <em className="serif-italic section-title__accent">
              Growing through experience.
            </em>
          </motion.h1>
          <motion.p
            className="education-hero__description"
            initial={immediate ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: immediate ? 0 : 0.36,
              delay: immediate ? 0 : 0.2,
              ease: 'easeOut',
            }}
          >
            My academic background, professional training, and continuous learning journey.
          </motion.p>
        </div>

        <motion.div
          className="editorial-rule"
          aria-hidden="true"
          initial={immediate ? false : { scaleX: 0, originX: 0 }}
          animate={{ scaleX: 1, originX: 0 }}
          transition={{
            duration: immediate ? 0 : 0.5,
            delay: immediate ? 0 : 0.25,
            ease: 'easeOut',
          }}
        />

        <section className="education-section" aria-labelledby="education-timeline-heading">
          <div className="education-section__heading">
            <span className="meta-label">Academic timeline</span>
            <h2 id="education-timeline-heading" className="education-section__title">
              Formal learning
            </h2>
          </div>

          <div className="education-timeline">
            <motion.div
              className="education-timeline__line"
              aria-hidden="true"
              initial={immediate ? false : { scaleY: 0 }}
              whileInView={immediate ? undefined : { scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: immediate ? 0 : 0.9, ease: 'easeOut' }}
            />
            <ol className="education-timeline__list">
              {SITE_CONFIG.education.map((entry, index) => {
                const isExpanded = expandedEntry === entry.id;
                const detailsId = `education-details-${entry.id}`;

                return (
                  <motion.li
                    className={`education-timeline__item${isExpanded ? ' is-expanded' : ''}`}
                    key={entry.id}
                    initial={immediate ? false : { opacity: 0, y: 10 }}
                    whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: immediate ? 0 : 0.36,
                      delay: immediate ? 0 : index * 0.1,
                      ease: 'easeOut',
                    }}
                  >
                    <button
                      type="button"
                      className="education-timeline__trigger"
                      aria-expanded={isExpanded}
                      aria-controls={isExpanded ? detailsId : undefined}
                      onMouseEnter={onHover}
                      onClick={() => {
                        onClickSound?.();
                        setExpandedEntry(isExpanded ? null : entry.id);
                      }}
                    >
                      <motion.span
                        className="education-timeline__milestone"
                        aria-hidden="true"
                        initial={immediate ? false : { opacity: 0, scale: 0.65 }}
                        whileInView={immediate ? undefined : { opacity: 1, scale: 1 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{
                          duration: immediate ? 0 : 0.32,
                          delay: immediate ? 0 : index * 0.1 + 0.08,
                        }}
                      />
                      <span className="education-timeline__index">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="education-timeline__main">
                        <span
                          className="education-timeline__program"
                          id={`education-title-${entry.id}`}
                        >
                          {entry.program}
                        </span>
                        <span className="education-timeline__institution">
                          {entry.institution}
                        </span>
                      </span>
                      <span className="education-timeline__year">{entry.year}</span>
                      <ChevronDown
                        className="education-timeline__chevron"
                        size={17}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          id={detailsId}
                          className="education-timeline__details"
                          aria-labelledby={`education-title-${entry.id}`}
                          initial={immediate ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: immediate ? 0 : 0.26, ease: 'easeOut' }}
                        >
                          <div className="education-timeline__details-inner">
                            <div className="education-detail">
                              <h3>Course description</h3>
                              <p>
                                {entry.description ||
                                  'Add a verified course description when available.'}
                              </p>
                            </div>
                            <div className="education-detail">
                              <h3>What I learned</h3>
                              {entry.learningOutcomes?.length ? (
                                <ul>
                                  {entry.learningOutcomes.map((outcome) => (
                                    <li key={outcome}>{outcome}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p>Add confirmed learning outcomes when available.</p>
                              )}
                            </div>
                            <div className="education-detail">
                              <h3>Key topics covered</h3>
                              {entry.keyTopics?.length ? (
                                <ul className="education-detail__tags">
                                  {entry.keyTopics.map((topic) => (
                                    <li key={topic}>{topic}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p>Add confirmed topics when available.</p>
                              )}
                            </div>
                            <div className="education-detail">
                              <h3>Related skills developed</h3>
                              {entry.relatedSkills?.length ? (
                                <ul className="education-detail__tags">
                                  {entry.relatedSkills.map((skill) => (
                                    <li key={skill}>{skill}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p>Add related skills when confirmed.</p>
                              )}
                            </div>
                            {entry.certificate && (
                              <a
                                className="education-certificate"
                                href={entry.certificate.href || entry.certificate.image}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <img
                                  src={entry.certificate.image}
                                  alt={entry.certificate.alt}
                                  loading="lazy"
                                  decoding="async"
                                />
                                <span>View certificate</span>
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </section>

        <section
          className="education-section education-highlights"
          aria-labelledby="education-highlights-heading"
        >
          <div className="education-section__heading education-section__heading--split">
            <div>
              <span className="meta-label">Learning highlights</span>
              <h2 id="education-highlights-heading" className="education-section__title">
                Knowledge built along the way.
              </h2>
            </div>
            <p className="section-note">Areas of study and practice.</p>
          </div>
          <div className="education-highlight-grid" role="group" aria-label="Learning areas">
            {SITE_CONFIG.learningHighlights.map((highlight, index) => {
              const Icon = highlightIcons[highlight.id] ?? BookOpen;
              const isSelected = selectedHighlight === highlight.id;

              return (
                <motion.button
                  type="button"
                  className={`education-highlight${isSelected ? ' is-selected' : ''}`}
                  key={highlight.id}
                  initial={immediate ? false : { opacity: 0, y: 10 }}
                  whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={immediate ? undefined : { y: -3 }}
                  whileTap={immediate ? undefined : { scale: 0.99 }}
                  transition={{
                    duration: immediate ? 0 : 0.3,
                    delay: immediate ? 0 : index * 0.06,
                    ease: 'easeOut',
                  }}
                  onMouseEnter={onHover}
                  onClick={() => {
                    onClickSound?.();
                    setSelectedHighlight(isSelected ? null : highlight.id);
                  }}
                  aria-pressed={isSelected}
                >
                  <span className="education-highlight__top">
                    <span className="education-highlight__index">
                      0{index + 1}
                    </span>
                    <Icon
                      className="education-highlight__icon"
                      size={18}
                      strokeWidth={1.65}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="education-highlight__title">{highlight.title}</span>
                  <span className="education-highlight__hint">
                    {isSelected ? 'Selected learning area' : 'Explore related skills'}
                  </span>
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence initial={false}>
            {selectedLearningHighlight && (
              <motion.div
                className="education-highlight-detail"
                initial={immediate ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: immediate ? 0 : 0.22, ease: 'easeOut' }}
                aria-live="polite"
              >
                <span className="meta-label">Related skills</span>
                <h3>{selectedLearningHighlight.title}</h3>
                <ul className="education-detail__tags">
                  {selectedLearningHighlight.relatedSkills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <section
          className="education-section education-achievements-section"
          aria-labelledby="education-achievements-heading"
        >
          <div className="education-section__heading">
            <span className="meta-label">Recognition</span>
            <h2
              id="education-achievements-heading"
              className="education-section__title"
            >
              Achievements &amp; Recognition
            </h2>
          </div>
          {SITE_CONFIG.achievements.length > 0 ? (
            <div className="education-achievement-grid">
              {SITE_CONFIG.achievements.map((achievement) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  reducedMotion={immediate}
                />
              ))}
            </div>
          ) : (
            <p className="education-empty-state">
              No verified achievements have been added yet.
            </p>
          )}
        </section>

        <section
          className="education-section education-practice"
          aria-labelledby="education-practice-heading"
        >
          <div className="education-section__heading education-section__heading--split">
            <div>
              <span className="meta-label">Learning in practice</span>
              <h2 id="education-practice-heading" className="education-section__title">
                From learning to building.
              </h2>
            </div>
            <p className="section-note">
              Selected projects from my Work section.
            </p>
          </div>
          <div className="education-project-grid">
            {SITE_CONFIG.projects.map((project, index) => (
              <motion.button
                type="button"
                className="education-project"
                key={project.id}
                initial={immediate ? false : { opacity: 0, y: 10 }}
                whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={immediate ? undefined : { y: -3 }}
                whileTap={immediate ? undefined : { scale: 0.99 }}
                transition={{
                  duration: immediate ? 0 : 0.3,
                  delay: immediate ? 0 : (index % 2) * 0.06,
                  ease: 'easeOut',
                }}
                onMouseEnter={onHover}
                onClick={() => handleProjectSelect(project)}
              >
                <span className="education-project__image">
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="education-project__body">
                  <span className="education-project__number">
                    PROJECT {project.number}
                  </span>
                  <span className="education-project__title">{project.title}</span>
                  <span className="education-project__description">
                    {project.description}
                  </span>
                  <span className="education-project__technologies">
                    {project.technologies.map((technology) => (
                      <span key={technology}>{technology}</span>
                    ))}
                  </span>
                  <span className="education-project__action">
                    View in Work <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </span>
              </motion.button>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
