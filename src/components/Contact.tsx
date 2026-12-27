import {ArrowUp, ArrowUpRight, Download} from 'lucide-react';
import {talk} from '../data/lettering';
import {phoneNumber, profile, whatsapp} from '../data/profile';
import {CopyEmail} from './CopyEmail';
import {Lettering} from './Lettering';

export function Contact() {
  return (
    <section className="scene finale" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="stage">
        <div className="sky" aria-hidden="true" />
        <div className="wrap">
          <h2 id="contact-title">
            <span className="sr-only">Let’s talk</span>
            <Lettering shapes={talk} id="talk" />
          </h2>
          <p className="place" aria-hidden="true">
            <span className="where">{profile.basedIn}</span> <span className="scene-clock" />
          </p>
          <div className="stage-copy">
            <div className="email-row">
              <a href={'mailto:' + profile.email}>{profile.email}</a>
              <CopyEmail />
            </div>
            <div className="contact-links">
              <a className="text-link" href={'tel:' + phoneNumber}>
                {profile.phone}
              </a>
              <a className="text-link" href={whatsapp}>
                WhatsApp <ArrowUpRight size={16} className="go" />
              </a>
              <a className="text-link" href={profile.github}>
                GitHub <ArrowUpRight size={16} className="go" />
              </a>
              <a className="text-link" href={profile.linkedin}>
                LinkedIn <ArrowUpRight size={16} className="go" />
              </a>
              <a className="text-link" href={profile.resume} download>
                Resume <Download size={16} className="down" />
              </a>
            </div>
            <footer>
              <span>
                © {new Date().getFullYear()} {profile.name}
              </span>
              <a className="text-link" href="#hero">
                Back to top <ArrowUp size={16} />
              </a>
            </footer>
          </div>
        </div>
        <div className="city" aria-hidden="true" />
        <div className="scrim" aria-hidden="true" />
      </div>
    </section>
  );
}
