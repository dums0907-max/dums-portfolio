import { SITE_CONFIG } from '../config/site';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useRef, useState } from 'react';

const marqueeSkillNames = [
  'HTML/CSS',
  'SQL',
  'MySQL',
  'Git/GitHub',
  'VS Code',
  'Linux',
  'Networking basics',
  'Troubleshooting',
];
const availableSkills = new Set(SITE_CONFIG.skills.flatMap((group) => group.items));
const marqueeSkills = marqueeSkillNames
  .filter((skill) => availableSkills.has(skill))
  .map((skill) => (skill === 'Networking basics' ? 'Networking Basics' : skill));

const constellationCategories = [
  {
    position: 'skill-node--top',
    groupId: 'programming-languages',
    label: 'Programming languages',
    endpoint: { x: 300, y: 39 },
  },
  {
    position: 'skill-node--right-top',
    groupId: 'web-and-database',
    label: 'Web and database',
    endpoint: { x: 486, y: 84 },
  },
  {
    position: 'skill-node--right-bottom',
    groupId: 'networking',
    label: 'Networking',
    endpoint: { x: 474, y: 246 },
  },
  {
    position: 'skill-node--left-bottom',
    groupId: 'professional-skills',
    label: 'Professional skills',
    endpoint: { x: 126, y: 246 },
  },
  {
    position: 'skill-node--left-top',
    groupId: 'tools-and-environments',
    label: 'Tools and environments',
    endpoint: { x: 114, y: 84 },
  },
] as const;

const constellationStars = [
  { x: 38, y: 42, variant: 'star--one' },
  { x: 562, y: 47, variant: 'star--two' },
  { x: 42, y: 158, variant: 'star--three' },
  { x: 558, y: 160, variant: 'star--one' },
  { x: 205, y: 279, variant: 'star--two' },
  { x: 395, y: 276, variant: 'star--three' },
];

interface SkillsViewProps {
  reducedMotion: boolean;
}

export function SkillsView({ reducedMotion }: SkillsViewProps) {
  const immediate = reducedMotion;
  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const constellationRef = useRef<HTMLDivElement | null>(null);
  const marqueeInView = useInView(marqueeRef, { amount: 0.1 });
  const constellationInView = useInView(constellationRef, { amount: 0.1 });
  const [selectedSkill, setSelectedSkill] = useState<string>(SITE_CONFIG.skills[0].items[0]);

  const selectedGroup =
    SITE_CONFIG.skills.find((group) => group.items.includes(selectedSkill)) ??
    SITE_CONFIG.skills[0];
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);
  const [hasSelectedCategory, setHasSelectedCategory] = useState(false);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 100, damping: 24 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 100, damping: 24 });
  const rotateY = useTransform(smoothPointerX, [-1, 1], [-1.1, 1.1]);
  const rotateX = useTransform(smoothPointerY, [-1, 1], [1.1, -1.1]);
  const activeGroupId = hoveredGroupId ?? selectedGroup.id;
  const activeNode = constellationCategories.find(
    (category) => category.groupId === activeGroupId,
  );

  const explanations: Record<string, string> = {
    'Programming languages': 'Core languages used for software and logic practice.',
    'Web and database': 'Tools used to build web pages and organize stored data.',
    'Tools and environments': 'Development tools used to write, manage, and run projects.',
    'Networking': 'Concepts for understanding connections and troubleshooting.',
    'Professional skills': 'Working habits that support practical project delivery.',
  };

  return (
    <section className="view-section view-section--panel" aria-labelledby="skills-heading">
      <div className="panel-shell">
        <div className="section-header">
          <motion.span
            className="section-kicker"
            initial={immediate ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: immediate ? 0 : 0.4, ease: 'easeOut' }}
          >
            02 / SKILLS
          </motion.span>
          <motion.h1
            id="skills-heading"
            className="section-title"
            initial={immediate ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: immediate ? 0 : 0.42,
              delay: immediate ? 0 : 0.1,
              ease: 'easeOut',
            }}
          >
            Foundations &amp;{' '}
            <em className="serif-italic section-title__accent">capabilities</em>
          </motion.h1>
        </div>

        <motion.div
          className="editorial-rule"
          aria-hidden="true"
          initial={immediate ? false : { scaleX: 0, originX: 0 }}
          animate={{ scaleX: 1, originX: 0 }}
          transition={{
            duration: immediate ? 0 : 0.5,
            delay: immediate ? 0 : 0.24,
            ease: 'easeOut',
          }}
        />

        <div
          ref={marqueeRef}
          className={`skills-marquee${immediate ? ' skills-marquee--static' : ''}${!immediate && !marqueeInView ? ' skills-marquee--paused' : ''}`}
          role="region"
          aria-label="Skills"
          tabIndex={0}
        >
          <div className="skills-marquee__track">
            {Array.from({ length: 4 }, (_, index) => index).map((index) => (
              <ul
                key={index}
                className="skills-marquee__set"
                aria-hidden={index > 0 || undefined}
              >
                {marqueeSkills.map((skill) => (
                  <li className="skills-marquee__item" key={skill}>
                    {skill}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="skills-grid">
          {SITE_CONFIG.skills.map((group, idx) => (
            <motion.article
              key={group.id}
              className="skill-group"
              initial={immediate ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: immediate ? 0 : 0.45,
                delay: immediate ? 0 : 0.34 + idx * 0.09,
                ease: 'easeOut',
              }}
            >
              <motion.div
                className="skill-group__divider"
                aria-hidden="true"
                initial={immediate ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: immediate ? 0 : 0.5,
                  delay: immediate ? 0 : 0.28 + idx * 0.09,
                  ease: 'easeOut',
                }}
              />
              <div className="skill-group__header">
                <motion.span
                  className="skill-group__index"
                  initial={immediate ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: immediate ? 0 : 0.28,
                    delay: immediate ? 0 : 0.42 + idx * 0.09,
                  }}
                >
                  0{idx + 1}
                </motion.span>
                <motion.h2
                  className="skill-group__title"
                  initial={immediate ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: immediate ? 0 : 0.32,
                    delay: immediate ? 0 : 0.48 + idx * 0.09,
                    ease: 'easeOut',
                  }}
                >
                  {group.category}
                </motion.h2>
              </div>
              <ul className="skill-group__list">
                {group.items.map((item, itemIndex) => (
                  <motion.li
                    key={item}
                    className="skill-group__item"
                    initial={immediate ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: immediate ? 0 : 0.3,
                      delay: immediate ? 0 : 0.58 + idx * 0.09 + itemIndex * 0.07,
                      ease: 'easeOut',
                    }}
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>

        <div
          ref={constellationRef}
          className={`skill-constellation${immediate ? ' skill-constellation--static' : ''}${!immediate && !constellationInView ? ' skill-constellation--paused' : ''}`}
          role="group"
          aria-label="Interactive skill constellation"
        >
          <motion.div
            className={`skill-constellation__map${hoveredGroupId ? ' has-hovered-node' : ''}`}
            style={{ rotateX, rotateY, transformPerspective: 1100 }}
            onPointerMove={
              immediate
                ? undefined
                : (event) => {
                    if (event.pointerType !== 'mouse') return;
                    const bounds = event.currentTarget.getBoundingClientRect();
                    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 2);
                    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
                  }
            }
            onPointerLeave={() => {
              pointerX.set(0);
              pointerY.set(0);
              setHoveredGroupId(null);
            }}
          >
            <svg
              className="skill-constellation__lines"
              viewBox="0 0 600 300"
              role="presentation"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              {constellationCategories.map((category, index) => {
                const isActive = category.groupId === activeGroupId;
                return (
                  <motion.line
                    key={category.groupId}
                    className={isActive ? 'is-active' : ''}
                    x1="300"
                    y1="150"
                    x2={category.endpoint.x}
                    y2={category.endpoint.y}
                    pathLength="1"
                    initial={immediate ? false : { strokeDashoffset: 1 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{
                      duration: immediate ? 0 : 0.75,
                      delay: immediate ? 0 : 0.12 + index * 0.08,
                      ease: 'easeOut',
                    }}
                  />
                );
              })}
              {constellationStars.map((star, index) => (
                <circle
                  key={`${star.x}-${star.y}`}
                  className={`skill-constellation__star ${star.variant}`}
                  cx={star.x}
                  cy={star.y}
                  r={index % 2 === 0 ? 1.4 : 1}
                />
              ))}
              {activeNode && !immediate && constellationInView && (
                <motion.circle
                  key={activeNode.groupId}
                  className="skill-constellation__particle"
                  r="2"
                  initial={{ cx: 300, cy: 150, opacity: 0 }}
                  animate={{
                    cx: [300, activeNode.endpoint.x, 300],
                    cy: [150, activeNode.endpoint.y, 150],
                    opacity: [0, 0.78, 0],
                  }}
                  transition={{ duration: 3.2, ease: 'linear', repeat: Infinity }}
                />
              )}
            </svg>
            <div className="skill-constellation__orbit" aria-hidden="true" />
            <button
              type="button"
              className={`skill-constellation__center${hasSelectedCategory || hoveredGroupId ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedSkill(selectedGroup.items[0]);
                setHasSelectedCategory(true);
              }}
              aria-label="JD skill center"
            >
              JD.
            </button>
            {constellationCategories.map((category) => {
              const group = SITE_CONFIG.skills.find(
                (item) => item.id === category.groupId,
              );
              if (!group) return null;
              const isSelected = selectedGroup.id === group.id;
              const isHovered = hoveredGroupId === group.id;
              return (
                <button
                  type="button"
                  key={group.id}
                  className={`skill-constellation__node ${category.position}${isSelected ? ' is-selected' : ''}${isHovered ? ' is-hovered' : ''}`}
                  onPointerEnter={() => setHoveredGroupId(group.id)}
                  onPointerLeave={() => setHoveredGroupId(null)}
                  onFocus={() => setHoveredGroupId(group.id)}
                  onBlur={() => setHoveredGroupId(null)}
                  onClick={() => {
                    setSelectedSkill(group.items[0]);
                    setHasSelectedCategory(true);
                  }}
                  aria-pressed={isSelected}
                >
                  {category.label}
                </button>
              );
            })}
          </motion.div>
          <div className="skill-constellation__details" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedGroup.id}
                initial={immediate ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={immediate ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: immediate ? 0 : 0.24, ease: 'easeOut' }}
              >
                <span className="project-playground__label">Selected category</span>
                <h2>{selectedGroup.category}</h2>
                <p>{explanations[selectedGroup.category]}</p>
                <div
                  className="skill-constellation__skills"
                  aria-label="Skills in this category"
                >
                  {selectedGroup.items.map((skill, index) => (
                    <motion.button
                      type="button"
                      key={skill}
                      className={selectedSkill === skill ? 'is-selected' : ''}
                      initial={immediate ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: immediate ? 0 : 0.2,
                        delay: immediate ? 0 : index * 0.04,
                      }}
                      onClick={() => {
                        setSelectedSkill(skill);
                        setHasSelectedCategory(true);
                      }}
                      aria-pressed={selectedSkill === skill}
                    >
                      {skill}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
