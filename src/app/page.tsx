import {Header} from '../components/Header';
import {Hero} from '../components/Hero';
import {About, Experience, Skills} from '../components/Career';
import {Projects} from '../components/Projects';
import {Contact} from '../components/Contact';
import {profile} from '../data/profile';
import {person} from './site';

export default function Portfolio() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(person).replace(/</g, '\\u003c')}}
      />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <header className="print-heading">
          <strong>
            {profile.name} ({profile.nickname})
          </strong>
          <p>
            {profile.role} · {profile.basedIn}
          </p>
          <div>
            {profile.email} · {profile.phone} · {profile.linkedin.replace('https://', '')}
          </div>
        </header>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
