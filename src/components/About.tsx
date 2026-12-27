import {Languages} from 'lucide-react';
import Image from 'next/image';
import day from '../../public/assets/portrait-day.webp';
import night from '../../public/assets/portrait-night.webp';
import {profile} from '../data/profile';

const portrait =
  'Pixel-art portrait of Wilson with short black hair, a navy jacket and a white T-shirt. A ragdoll cat sits in front of him and the Petronas Towers rise behind.';

export function About() {
  const [lead, ...rest] = profile.about;
  return (
    <section id="about" className="wrap section about" aria-labelledby="about-title" tabIndex={-1}>
      <h2 id="about-title" data-lines>
        I’m {profile.name}.
      </h2>
      <div className="about-photo" data-resolve>
        {/* Drawn pixel by pixel, so the files are served as they are. Only the one for the current theme loads. */}
        <Image className="night" src={night} alt={portrait} unoptimized />
        <Image className="day" src={day} alt={portrait} unoptimized />
      </div>
      <p className="lead" data-kindle>
        {lead}
      </p>
      <div className="about-more">
        {rest.map(paragraph => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="languages">
          <Languages size={20} aria-hidden="true" />
          {profile.languages.join(', ')}
        </p>
      </div>
    </section>
  );
}
