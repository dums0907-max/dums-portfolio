import { ArrowUpRight, Mail } from 'lucide-react';
import { CopyEmailButton } from '../components/CopyEmailButton';
import { SITE_CONFIG } from '../config/site';

interface ContactViewProps {
  onHover?: () => void;
  onClickSound?: () => void;
}

export function ContactView({ onHover, onClickSound }: ContactViewProps) {
  const { person, socialLinks } = SITE_CONFIG;

  return (
    <section className="view-section view-section--panel" aria-labelledby="contact-heading">
      <div className="panel-shell panel-shell--narrow">
        <div className="section-header">
          <span className="section-kicker">05 / CONTACT</span>
          <h1 id="contact-heading" className="section-title">
            Start a{' '}
            <em className="serif-italic section-title__accent">conversation</em>
          </h1>
        </div>

        <div className="editorial-rule" aria-hidden="true" />

        <div className="contact-layout">
          <div className="contact-primary">
            <span className="meta-label">Direct email</span>
            <p className="contact-email-display">{person.email}</p>

            <div className="contact-email-actions">
              <a
                href={`mailto:${person.email}`}
                className="btn-primary"
                onMouseEnter={onHover}
                onClick={onClickSound}
              >
                <Mail size={16} strokeWidth={1.85} aria-hidden="true" />
                <span>Send email</span>
              </a>

              <CopyEmailButton
                email={person.email}
                variant="pill"
                onHover={onHover}
                onInteract={onClickSound}
              />
            </div>
          </div>

          <div className="contact-socials">
            <span className="meta-label">Profiles</span>
            <ul className="social-list">
              {socialLinks.map((social) => (
                <li key={social.id} className="social-list__item">
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="external"
                    className="social-row"
                    onMouseEnter={onHover}
                    onClick={onClickSound}
                  >
                    <div>
                      <span className="social-row__label">{social.label}</span>
                      <span className="social-row__handle">{social.handle}</span>
                    </div>
                    <ArrowUpRight size={17} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
