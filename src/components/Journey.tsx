import {ArrowRight} from 'lucide-react';
import type {CSSProperties} from 'react';
import {career, education} from '../data/career';
import {profile} from '../data/profile';
import {NightSky, Rooftops, Tower} from './Tower';

const years = (period: string) => {
  const [from, to = from] = period.split(' – ');
  return {from: Number(from), to: to === 'Present' ? new Date().getFullYear() : Number(to)};
};

// Qualifications earned over the same years share a stop.
const studies = Array.from(new Set(education.map(item => item.period))).map(period => ({
  period,
  courses: education.filter(item => item.period === period),
}));

const stops = [
  ...career.map((job, index) => ({...job, kind: job.field, id: 'role-' + index, courses: null})),
  ...studies.map(study => ({...study, kind: 'Study' as const, id: 'study-' + years(study.period).from})),
]
  .map((stop, index) => ({...stop, ...years(stop.period), index}))
  // Oldest first. Within a year, the earlier entry in the data is the later one in life.
  .sort((a, b) => a.from - b.from || b.index - a.index);

const crowns = {Software: 'mast', Esports: 'dome', Study: 'steps'} as const;

export function Journey() {
  const first = (field: string) => stops.find(stop => stop.kind === field)!.id;
  return (
    <section
      id="resume"
      className="journey"
      aria-labelledby="career-title"
      tabIndex={-1}
      style={{'--stops': stops.length} as CSSProperties}>
      <div className="journey-view">
        <NightSky />
        <Rooftops />
        <div className="journey-track">
          <div className="journey-intro">
            <h2 id="career-title" data-lines>
              Experience
            </h2>
            <p>{profile.basedIn}</p>
            <div className="career-jumps">
              {(['Esports', 'Software'] as const).map(field => (
                <a key={field} className="career-jump" href={'#' + first(field)}>
                  <strong>{career.filter(job => job.field === field).length}</strong>
                  {field} roles <ArrowRight size={17} className="go" />
                </a>
              ))}
            </div>
          </div>
          <ol className="stops">
            {stops.map((stop, index) => (
              <li className="stop" key={stop.id} id={stop.id} data-kind={stop.kind}>
                <div className="stop-text">
                  <span className="year" aria-hidden="true">
                    {stop.from}
                  </span>
                  <span className="period">{stop.period}</span>
                  {stop.courses ? (
                    <>
                      <h3 className="position">{profile.school}</h3>
                      {stop.courses.map(course => (
                        <div className="course" key={course.degree}>
                          <strong>{course.degree}</strong>
                          <p>
                            {course.major}. CGPA {course.cgpa}
                          </p>
                        </div>
                      ))}
                    </>
                  ) : (
                    <>
                      <h3 className="position">{stop.role}</h3>
                      <p className="company">
                        {stop.company}, {stop.contract.toLowerCase()}
                      </p>
                      <p className="highlight">{stop.highlight}</p>
                      <p className="details">{stop.details}</p>
                    </>
                  )}
                </div>
                <Tower
                  seed={index + 3}
                  columns={stop.id === 'role-0' ? 7 : 10 + (index % 3) * 2}
                  floors={(stop.id === 'role-0' ? 22 : 13) + Math.max(1, stop.to - stop.from) * 5}
                  crown={stop.id === 'role-0' ? 'twin' : crowns[stop.kind]}
                />
              </li>
            ))}
          </ol>
        </div>
        <div className="road" aria-hidden="true">
          <i />
        </div>
      </div>
    </section>
  );
}
