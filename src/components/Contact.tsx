import {ArrowUp, ArrowUpRight, Download} from 'lucide-react';
import {phoneNumber, profile, whatsapp} from '../data/profile';
import {CopyEmail} from './CopyEmail';

export function Contact() {
  return (
    <section className="contact" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="wrap">
        <div className="kicker">05 / Contact</div>
        <h2 id="contact-title">
          Let’s talk<span>.</span>
        </h2>
        <div className="email-row">
          <a href={'mailto:' + profile.email}>{profile.email}</a>
          <CopyEmail />
        </div>
        <div className="contact-links">
          <a href={'tel:' + phoneNumber}>{profile.phone}</a>
          <a href={whatsapp}>
            WhatsApp <ArrowUpRight size={15} />
          </a>
          <a href={profile.github}>
            GitHub <ArrowUpRight size={15} />
          </a>
          <a href={profile.linkedin}>
            LinkedIn <ArrowUpRight size={15} />
          </a>
          <a href={profile.resume} download>
            Resume <Download size={15} />
          </a>
        </div>
        <footer>
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <a href="#hero">
            Back to top <ArrowUp size={16} />
          </a>
        </footer>
      </div>
    </section>
  );
}
