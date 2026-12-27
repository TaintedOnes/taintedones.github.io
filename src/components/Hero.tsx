import {ArrowDown, ArrowUpRight, Download, Mail} from 'lucide-react';
import {profile} from '../data/profile';
import GithubIcon from './Icon/GithubIcon';
import LinkedInIcon from './Icon/LinkedInIcon';
import {Sky} from './Sky';
import {LocalTime} from './LocalTime';

function Stars() {
  return (
    <svg aria-hidden="true" className="sparkles" viewBox="0 0 50 54" fill="currentColor">
      <path d="M16 14h4v10h4v4h10v4H24v4h-4v10h-4V36h-4v-4H2v-4h10v-4h4z" />
      <path d="M39 0h3v6h6v3h-6v6h-3V9h-6V6h6zM38 41h2v4h4v2h-4v4h-2v-4h-4v-2h4z" />
    </svg>
  );
}

export function Hero() {
  return (
    <section id="hero" aria-labelledby="greeting" tabIndex={-1}>
      <Sky />
      <div className="wrap stage">
        <div className="intro">
          <div className="location">
            <span className="beacon" />
            {profile.basedIn}
            <LocalTime />
          </div>
          <h1 id="greeting">
            Hi, I’m <span>{profile.nickname}.</span>
            <Stars />
          </h1>
          <p className="role">
            {profile.role}
            <span aria-hidden="true" className="caret" />
          </p>
          <p className="description">{profile.intro}</p>
          <div className="actions">
            <a href="#portfolio" className="button primary">
              View projects <ArrowUpRight size={19} />
            </a>
            <a href={profile.resume} className="button secondary" download>
              Download resume <Download size={18} />
            </a>
          </div>
          <div className="networks">
            <a href={profile.github} aria-label="GitHub">
              <GithubIcon />
            </a>
            <a href={profile.linkedin} aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
            <a href={'mailto:' + profile.email} aria-label="Email Wilson">
              <Mail />
            </a>
          </div>
        </div>
        <a className="scroll-link" href="#about">
          <ArrowDown size={16} />
          Scroll to explore
        </a>
      </div>
    </section>
  );
}
