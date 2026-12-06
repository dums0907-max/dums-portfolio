import { ArrowRight, Blocks, Compass, Sparkles } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG, type ViewId } from '../config/site';

const approachCards = [
  {
    id: 'explore',
    number: '01',
    title: 'Explore',
    description: 'Discovering new technologies, tools, and ideas.',
    Icon: Compass,
  },
  {
    id: 'build',
    number: '02',
    title: 'Build',
    description: 'Turning knowledge into practical projects and solutions.',
    Icon: Blocks,
  },
  {
    id: 'improve',
    number: '03',
    title: 'Improve',
    description: 'Learning from challenges, refining skills, and continuously growing.',
    Icon: Sparkles,
  },
];

interface AboutViewProps {
  onNavigate: (view: ViewId) => void;
  reducedMotion: boolean;
  onHover?: () => void;
  onClickSound?: () => void;
}

export function AboutView({
  onNavigate,
  reducedMotion,
  onHover,
  onClickSound,
}: AboutViewProps) {
  const { person } = SITE_CONFIG;
  const [firstSentence, secondSentence] = person.aboutSupporting.split('. ');
  const firstWords = `${firstSentence}.`.split(' ');
  const secondWords = secondSentence?.split(' ') ?? [];
  const biographySentences =
    person.about.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((text) => text.trim()) ??
    [person.about];
  const immediate = reducedMotion;
  const [selectedApproach, setSelectedApproach] = useState<string | null>(null);
  const aboutSurfaceRef = useRef<HTMLElement | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const marqueeInView = useInView(marqueeRef, { amount: 0.1 });

  const clearPortraitParallax = () => {
    aboutSurfaceRef.current?.style.removeProperty('--about-portrait-x');
    aboutSurfaceRef.current?.style.removeProperty('--about-portrait-y');
    aboutSurfaceRef.current = null;
  };

  useEffect(() => clearPortraitParallax, []);

  return (
    <section
      className="view-section view-section--panel about-view"
      aria-labelledby="about-heading"
      onPointerMove={
        immediate
          ? undefined
          : (event) => {
              if (event.pointerType !== 'mouse') return;
              const screen = event.currentTarget.closest<HTMLElement>('.laptop-screen-ui');
              if (!screen) return;
              const bounds = event.currentTarget.getBoundingClientRect();
              const distance = window.innerWidth < 768 ? 4 : 8;
              const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * distance;
              const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * distance * 0.75;
              aboutSurfaceRef.current = screen;
              screen.style.setProperty('--about-portrait-x', `${x.toFixed(2)}px`);
              screen.style.setProperty('--about-portrait-y', `${y.toFixed(2)}px`);
            }
      }
      onPointerLeave={clearPortraitParallax}
    >
      <div className="panel-shell panel-shell--narrow">
        <div className="section-header">
          <motion.span
            className="section-kicker"
            initial={immediate ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: immediate ? 0 : 0.4, ease: 'easeOut' }}
          >
            01 / ABOUT
          </motion.span>
          <h1 id="about-heading" className="section-title">
            <span className="section-title__black" aria-hidden="true">
              {firstWords.map((word, index) => (
                <span className="section-title__word" key={`${word}-${index}`}>
                  <motion.span
                    initial={immediate ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: immediate ? 0 : 0.38,
                      delay: immediate ? 0 : 0.12 + index * 0.045,
                      ease: 'easeOut',
                    }}
                  >
                    {word}
                  </motion.span>{' '}
                </span>
              ))}
            </span>
            {secondWords.length > 0 && (
              <em
                className="serif-italic section-title__accent"
                aria-hidden="true"
              >
                {secondWords.map((word, index) => (
                  <span className="section-title__word" key={`${word}-${index}`}>
                    <motion.span
                      initial={immediate ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: immediate ? 0 : 0.38,
                        delay: immediate ? 0 : 0.38 + index * 0.055,
                        ease: 'easeOut',
                      }}
                    >
                      {word}
                    </motion.span>{' '}
                  </span>
                ))}
              </em>
            )}
            <span className="sr-only">{person.aboutSupporting}</span>
          </h1>
        </div>

        <div className="editorial-rule" aria-hidden="true" />

        <div className="about-grid">
          <motion.div
            className="about-grid__meta"
            initial={immediate ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: immediate ? 0 : 0.38,
              delay: immediate ? 0 : 0.62,
              ease: 'easeOut',
            }}
          >
            <span className="meta-label">Profile</span>
            <p className="meta-value">{person.name}</p>
            <p className="meta-subvalue">{person.role}</p>
          </motion.div>

          <div className="about-grid__body">
            <p className="editorial-prose">
              <span className="sr-only">{person.about}</span>
              <span aria-hidden="true">
                {biographySentences.map((sentence, index) => (
                  <motion.span
                    className="editorial-prose__sentence"
                    key={`${sentence}-${index}`}
                    initial={immediate ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: immediate ? 0 : 0.34,
                      delay: immediate ? 0 : 0.72 + index * 0.09,
                      ease: 'easeOut',
                    }}
                  >
                    {sentence}{' '}
                  </motion.span>
                ))}
              </span>
            </p>

            <div className="panel-inline-actions">
              <motion.button
                type="button"
                className="btn-primary"
                initial={immediate ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={immediate ? undefined : { y: -2 }}
                whileTap={immediate ? undefined : { y: 0 }}
                transition={{
                  opacity: { duration: immediate ? 0 : 0.32, delay: immediate ? 0 : 0.94 },
                  y: { duration: immediate ? 0 : 0.32, delay: immediate ? 0 : 0.94, ease: 'easeOut' },
                }}
                onMouseEnter={onHover}
                onClick={() => {
                  onClickSound?.();
                  onNavigate('work');
                }}
              >
                <span>Explore selected work</span>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                className="btn-secondary"
                initial={immediate ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={immediate ? undefined : { y: -2 }}
                whileTap={immediate ? undefined : { y: 0 }}
                transition={{
                  opacity: { duration: immediate ? 0 : 0.32, delay: immediate ? 0 : 1.02 },
                  y: { duration: immediate ? 0 : 0.32, delay: immediate ? 0 : 1.02, ease: 'easeOut' },
                }}
                onMouseEnter={onHover}
                onClick={() => {
                  onClickSound?.();
                  onNavigate('skills');
                }}
              >
                <span>View skills</span>
              </motion.button>
            </div>
          </div>
        </div>

        <motion.div
          className="about-approach"
          initial={immediate ? false : { opacity: 0, y: 12 }}
          whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: immediate ? 0 : 0.4, ease: 'easeOut' }}
        >
          <div className="about-approach__heading">
            <span className="section-kicker">MY APPROACH / 03</span>
          </div>
          <div className="about-approach__grid" role="group" aria-label="My approach">
            {approachCards.map(({ id, number, title, description, Icon }, index) => (
              <motion.button
                type="button"
                key={id}
                className={`about-approach__card${selectedApproach === id ? ' is-selected' : ''}`}
                initial={immediate ? false : { opacity: 0, y: 8 }}
                whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                whileHover={immediate ? undefined : { y: -4 }}
                whileTap={immediate ? undefined : { scale: 0.99 }}
                transition={{
                  duration: immediate ? 0 : 0.28,
                  delay: immediate ? 0 : index * 0.07,
                  ease: 'easeOut',
                }}
                onMouseEnter={onHover}
                onClick={() => {
                  onClickSound?.();
                  setSelectedApproach(id);
                }}
                aria-pressed={selectedApproach === id}
              >
                <span className="about-approach__card-top">
                  <span className="about-approach__number">{number}</span>
                  <Icon
                    className="about-approach__icon"
                    size={17}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>
                <span className="about-approach__title">{title}</span>
                <span className="about-approach__description">{description}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <div
          ref={marqueeRef}
          className={`about-statement-marquee${marqueeInView ? '' : ' about-statement-marquee--paused'}`}
          role="img"
          aria-label="Learn, create, experiment, improve"
        >
          <div className="about-statement-marquee__track">
            {Array.from({ length: 4 }, (_, index) => (
              <span
                className="about-statement-marquee__set"
                key={index}
                aria-hidden="true"
              >
                LEARN <i>•</i> CREATE <i>•</i> EXPERIMENT <i>•</i> IMPROVE <i>•</i>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
