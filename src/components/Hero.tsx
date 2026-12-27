import {ArrowDown, Download, Mail} from 'lucide-react';
import type {CSSProperties} from 'react';
import {wilson} from '../data/lettering';
import {profile} from '../data/profile';
import GithubIcon from './Icon/GithubIcon';
import LinkedInIcon from './Icon/LinkedInIcon';
import {Lettering} from './Lettering';
import {LocalTime} from './LocalTime';
import {PauseScene} from './PauseScene';

const order = (i: number) => ({'--i': i}) as CSSProperties;

export function Hero() {
  return (
    <section id="hero" className="scene" aria-labelledby="greeting" tabIndex={-1}>
      <div className="stage">
        <div className="sky" aria-hidden="true" />
        <div className="wrap">
          <div className="stage-top">
            <p className="hello" aria-hidden="true">
              Hi, I’m
            </p>
          </div>
          <h1 id="greeting">
            <span className="sr-only">Hi, I’m {profile.nickname}.</span>
            <Lettering shapes={wilson} id="name" />
          </h1>
          <p className="place">
            <span className="where">{profile.basedIn}</span> <LocalTime />
          </p>
          <div className="stage-copy">
            <p className="role" style={order(1)}>
              {profile.role}
            </p>
            <p className="description" style={order(2)}>
              {profile.intro}
            </p>
            <div className="actions" style={order(3)}>
              <a href="#portfolio" className="button primary">
                View projects <ArrowDown size={18} className="down" />
              </a>
              <a href={profile.resume} className="button secondary" download>
                Download resume <Download size={18} className="down" />
              </a>
            </div>
            <div className="networks" style={order(4)}>
              <a className="icon-btn" href={profile.github} aria-label="GitHub">
                <GithubIcon />
              </a>
              <a className="icon-btn" href={profile.linkedin} aria-label="LinkedIn">
                <LinkedInIcon />
              </a>
              <a className="icon-btn" href={'mailto:' + profile.email} aria-label="Email Wilson">
                <Mail />
              </a>
            </div>
          </div>
        </div>
        <div className="city" aria-hidden="true" />
        <div className="scrim" aria-hidden="true" />
        <PauseScene />
      </div>
    </section>
  );
}
