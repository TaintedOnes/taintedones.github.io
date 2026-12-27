import {Header} from '../components/Header';
import {Hero} from '../components/Hero';
import {About} from '../components/About';
import {Journey} from '../components/Journey';
import {Projects} from '../components/Projects';
import {Skills} from '../components/Skills';
import {Contact} from '../components/Contact';
import {Motion} from '../components/Motion';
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
      <Motion />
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
        <Journey />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
