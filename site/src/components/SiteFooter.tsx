import { useId } from 'react';
import { ArrowUpRight, AtSign, Heart, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AUTHOR } from '../../shared/author';
import { BRAND } from '../../shared/brand';

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.53-1.35-1.29-1.71-1.29-1.71-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.18 1.77 1.18 1.04 1.78 2.72 1.27 3.38.97.1-.75.41-1.27.74-1.56-2.56-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.13v3.15c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z"
      />
    </svg>
  );
}

function initials(name: string): string {
  const parts = name.replace(/^Dr\.\s*/i, '').split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? 'A';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : '';
  return `${first}${last}`.toUpperCase();
}

export function SiteFooter({ variant = 'rail' }: { variant?: 'rail' | 'sheet' }) {
  const baseId = useId();
  const projectsId = `${baseId}-projects`;
  const clinicId = `${baseId}-clinic`;
  return (
    <footer className={`app-footer app-footer--${variant}`}>
      <div className="app-footer__body">
        <div className="app-footer__intro">
          <p className="eyebrow">About</p>
          <h2>
            Clinical motion,
            <br />
            <em>made personal.</em>
          </h2>
          <p className="app-footer__bio">{AUTHOR.bio}</p>
        </div>

        <div className="app-footer__author">
          <span className="app-footer__avatar" aria-hidden="true">
            {initials(AUTHOR.name)}
          </span>
          <span className="app-footer__author-copy">
            <strong>
              <a href={AUTHOR.instagram.url} target="_blank" rel="me noreferrer">
                {AUTHOR.name}
              </a>
            </strong>
            <small>{AUTHOR.role} · Mosul, Iraq</small>
          </span>
        </div>

        <p className="app-footer__credit">
          <Heart size={12} fill="currentColor" aria-hidden="true" />
          Made with love by{' '}
          <a href={AUTHOR.instagram.url} target="_blank" rel="me noreferrer">
            {AUTHOR.name}
          </a>{' '}
          in Mosul, Iraq.
        </p>

        <section className="app-footer__group" aria-labelledby={projectsId}>
          <h3 id={projectsId}>Projects</h3>
          <div className="app-footer__projects">
            {AUTHOR.projects.map((project) => (
              <a
                key={project.name}
                className="app-footer__project"
                href={project.url}
                target="_blank"
                rel="noreferrer"
              >
                <span>
                  <strong>{project.name}</strong>
                  <small>{project.tagline}</small>
                </span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <section className="app-footer__group" aria-labelledby={clinicId}>
          <h3 id={clinicId}>Clinic &amp; social</h3>
          <a className="app-footer__contact" href={AUTHOR.clinic.url} target="_blank" rel="noreferrer">
            <MapPin size={14} aria-hidden="true" />
            <span>
              <strong>{AUTHOR.clinic.name}</strong>
              <small>Orthodontics &amp; implants, Mosul</small>
            </span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a
            className="app-footer__contact"
            href={AUTHOR.instagram.url}
            target="_blank"
            rel="me noreferrer"
          >
            <AtSign size={14} aria-hidden="true" />
            <span>
              <strong>{AUTHOR.instagram.handle}</strong>
              <small>Documented clinical cases</small>
            </span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a
            className="app-footer__contact"
            href={AUTHOR.github.url}
            target="_blank"
            rel="me noreferrer"
          >
            <GitHubIcon />
            <span>
              <strong>GitHub</strong>
              <small>{AUTHOR.github.handle}</small>
            </span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </section>

        <section className="app-footer__usage" aria-labelledby={`${baseId}-usage`}>
          <h3 id={`${baseId}-usage`}>Use &amp; attribution</h3>
          <p>
            You may use these videos in your projects and lectures. Please credit{' '}
            <Link to="/">{BRAND.name}</Link> and link back to this site.
          </p>
        </section>

        <div className="app-footer__bottom">
          <span>
            © {BRAND.year} {BRAND.name}
          </span>
          <span>Made in Mosul, Iraq</span>
        </div>
      </div>
    </footer>
  );
}
