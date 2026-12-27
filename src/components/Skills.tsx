import {ArrowUpRight} from 'lucide-react';
import {skills} from '../data/career';

/** Rows of technologies happen to make a keyboard. */
export function Skills() {
  return (
    <section className="wrap section skills" id="skills" aria-labelledby="skills-title" tabIndex={-1}>
      <h2 id="skills-title" data-lines>
        Technical skills
      </h2>
      <div className="desk">
        <div className="keyboard">
          {skills.map(({group, items, context, link}) => (
            <div className="key-row" key={group}>
              <h3>{group}</h3>
              <ul>
                {items.map(name => (
                  <li key={name} className="key" data-letter={name[0].toLowerCase()}>
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
              <a href={'#' + link} className="text-link">
                {context} <ArrowUpRight size={16} className="go" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
