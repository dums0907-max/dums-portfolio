import { ArrowRight, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { CopyEmailButton } from '../components/CopyEmailButton';
import { SITE_CONFIG, type ViewId } from '../config/site';

interface HomeViewProps {
  onNavigate: (view: ViewId) => void;
  onPortraitSlotChange: (element: HTMLDivElement | null) => void;
  reducedMotion: boolean;
  playEntrance: boolean;
  onEntranceComplete: () => void;
  onHover?: () => void;
  onClickSound?: () => void;
}

const editorialEase = [0.22, 1, 0.36, 1] as const;

const fadeUpVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export function HomeView({
  onNavigate,
  onPortraitSlotChange,
  reducedMotion,
  playEntrance,
  onEntranceComplete,
  onHover,
  onClickSound,
}: HomeViewProps) {
  const animateEntrance = playEntrance && !reducedMotion;
  const { person } = SITE_CONFIG;
  const taglineParts = person.tagline.split('meaningful');
  const nameWords = person.name.split(' ');

  return (
    <section className="view-section view-section--home" aria-labelledby="home-heading">
      <div className="home-editorial">
        <motion.p
          className="eyebrow"
          initial={animateEntrance ? 'hidden' : false}
          animate={animateEntrance ? 'visible' : undefined}
          variants={fadeUpVariants}
          transition={{
            duration: animateEntrance ? 0.6 : 0,
            ease: editorialEase,
          }}
        >
          <span className="eyebrow__dot" aria-hidden="true" />
          <span>{person.greeting}</span>
        </motion.p>

        <h1
          id="home-heading"
          className="home-title"
          aria-label={person.name}
        >
          {nameWords.map((word, index) => (
            <span key={`${word}-${index}`}>
              <motion.span
                className="home-title__word"
                initial={animateEntrance ? { opacity: 0, y: 18 } : false}
                animate={
                  animateEntrance ? { opacity: 1, y: 0 } : undefined
                }
                transition={{
                  duration: animateEntrance ? 0.45 : 0,
                  delay: animateEntrance ? 0.2 + index * 0.055 : 0,
                  ease: editorialEase,
                }}
              >
                {word}
              </motion.span>
              {index < nameWords.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>

        <motion.p
          className="home-role"
          initial={animateEntrance ? 'hidden' : false}
          animate={animateEntrance ? 'visible' : undefined}
          variants={fadeUpVariants}
          transition={{
            duration: animateEntrance ? 0.45 : 0,
            delay: animateEntrance ? 0.55 : 0,
            ease: editorialEase,
          }}
        >
          {person.role}
        </motion.p>

        <motion.p
          className="home-tagline"
          initial={animateEntrance ? 'hidden' : false}
          animate={animateEntrance ? 'visible' : undefined}
          variants={fadeUpVariants}
          transition={{
            duration: animateEntrance ? 0.48 : 0,
            delay: animateEntrance ? 0.75 : 0,
            ease: editorialEase,
          }}
        >
          {taglineParts.length === 2 ? (
            <>
              {taglineParts[0]}
              <em className="serif-italic">meaningful</em>
              {taglineParts[1]}
            </>
          ) : (
            person.tagline
          )}
        </motion.p>

        <motion.p
          className="home-summary"
          initial={animateEntrance ? 'hidden' : false}
          animate={animateEntrance ? 'visible' : undefined}
          variants={fadeUpVariants}
          transition={{
            duration: animateEntrance ? 0.45 : 0,
            delay: animateEntrance ? 1 : 0,
            ease: editorialEase,
          }}
        >
          {person.heroSummary}
        </motion.p>

        <div className="home-actions">
          <motion.button
            type="button"
            className="btn-primary"
            initial={animateEntrance ? { opacity: 0, y: 18 } : false}
            animate={
              animateEntrance ? { opacity: 1, y: 0 } : undefined
            }
            transition={{
              duration: animateEntrance ? 0.45 : 0,
              delay: animateEntrance ? 1.2 : 0,
              ease: editorialEase,
            }}
            onMouseEnter={onHover}
            onClick={() => {
              onClickSound?.();
              onNavigate('work');
            }}
          >
            <span>View my projects</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </motion.button>

          <motion.button
            type="button"
            className="btn-secondary"
            initial={animateEntrance ? { opacity: 0, y: 18 } : false}
            animate={
              animateEntrance ? { opacity: 1, y: 0 } : undefined
            }
            transition={{
              duration: animateEntrance ? 0.45 : 0,
              delay: animateEntrance ? 1.29 : 0,
              ease: editorialEase,
            }}
            onMouseEnter={onHover}
            onClick={() => {
              onClickSound?.();
              onNavigate('about');
            }}
          >
            <span>About me</span>
          </motion.button>
        </div>

        <motion.div
          className="home-contact-strip"
          initial={animateEntrance ? 'hidden' : false}
          animate={animateEntrance ? 'visible' : undefined}
          variants={fadeUpVariants}
          transition={{
            duration: animateEntrance ? 0.45 : 0,
            delay: animateEntrance ? 1.4 : 0,
            ease: editorialEase,
          }}
          onAnimationComplete={
            animateEntrance ? onEntranceComplete : undefined
          }
        >
          <a
            href={`mailto:${person.email}`}
            className="home-email-link"
            onMouseEnter={onHover}
          >
            <Mail size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>{person.email}</span>
          </a>
          <CopyEmailButton
            email={person.email}
            variant="inline"
            onHover={onHover}
            onInteract={onClickSound}
          />
        </motion.div>
      </div>

      <div
        ref={onPortraitSlotChange}
        className="home-portrait-slot"
      />
    </section>
  );
}
