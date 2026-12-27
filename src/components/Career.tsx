import Image from 'next/image';
import {ArrowUpRight, Braces, ChevronDown, CodeXml, Database, GraduationCap, Languages, Plus} from 'lucide-react';
import {CareerJump} from './CareerJump';
import {profile} from '../data/profile';
import {career, education, skills} from '../data/career';
import photo from '../../public/assets/me.png';

export function About() {
  return (
    <section id="about" className="wrap section" aria-labelledby="about-title" tabIndex={-1}>
      <div className="about-grid reveal">
        <div className="about-photo">
          <Image src={photo} alt="Wilson by a lakeside" sizes="(max-width:720px) 50vw, 370px" />
        </div>
        <div className="story">
          <div className="kicker">01 / About me</div>
          <h2 id="about-title">I’m {profile.name}.</h2>
          {profile.about.map(p => (
            <p key={p}>{p}</p>
          ))}
          <div className="languages">
            <Languages size={19} />
            <span>{profile.languages.join(' · ')}</span>
          </div>
          <details className="education">
            <summary>
              <GraduationCap size={21} />
              <span>Education</span>
              <ChevronDown size={18} className="chevron" />
            </summary>
            <p>{profile.school}</p>
            {education.map(item => (
              <div key={item.degree}>
                <h3>{item.degree}</h3>
                <p>{item.major}</p>
                <small>
                  {item.period} · CGPA {item.cgpa}
                </small>
              </div>
            ))}
          </details>
        </div>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="resume" className="wrap section split" aria-labelledby="career-title" tabIndex={-1}>
      <div className="section-intro">
        <div className="kicker">02 / Career</div>
        <h2 id="career-title">Experience</h2>
        <p>{profile.basedIn}</p>
        <div className="career-jumps">
          {Array.from(new Set(career.map(job => job.field))).map(field => (
            <CareerJump
              key={field}
              first={'role-' + career.findIndex(job => job.field === field)}
              count={career.filter(job => job.field === field).length}
              label={field + ' roles'}
            />
          ))}
        </div>
      </div>
      <div className="timeline">
        {career.map((item, index) => (
          <details className="job reveal" id={'role-' + index} key={item.company} open={index === 0}>
            <summary>
              <span className="period">{item.period}</span>
              <span className="position">{item.role}</span>
              <span className="company">
                {item.company} · {item.contract}
              </span>
              <Plus size={20} className="more" />
            </summary>
            <div className="job-body">
              <strong>{item.highlight}</strong>
              <p>{item.details}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

const icons = [CodeXml, Braces, Database];

export function Skills() {
  return (
    <section className="wrap section split" id="skills" aria-labelledby="skills-title" tabIndex={-1}>
      <div className="section-intro">
        <div className="kicker">04 / Toolkit</div>
        <h2 id="skills-title">Technical skills</h2>
      </div>
      <div className="skill-groups">
        {skills.map(({group, items, context, link}, index) => {
          const Icon = icons[index];
          return (
            <details key={group} className="skill reveal" open={index === 0}>
              <summary>
                <Icon size={24} />
                <span>{group}</span>
                <span className="count">{String(items.length).padStart(2, '0')}</span>
                <ChevronDown size={20} className="chevron" />
              </summary>
              <ul className="tags">
                {items.map(name => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <a href={'#' + link} className="inline-link">
                {context} <ArrowUpRight size={16} />
              </a>
            </details>
          );
        })}
      </div>
    </section>
  );
}
