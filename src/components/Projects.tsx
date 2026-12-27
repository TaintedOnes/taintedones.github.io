import Image from 'next/image';
import {ArrowUpRight, Minus, Plus} from 'lucide-react';
import {projects} from '../data/projects';
import {Filters} from './Filters';
import {PreviewLink} from './PreviewLink';

export function Projects() {
  return (
    <section className="wrap section projects" id="portfolio" aria-labelledby="projects-title" tabIndex={-1}>
      <div className="section-intro">
        <div className="kicker">03 / Portfolio</div>
        <h2 id="projects-title">Selected projects</h2>
      </div>
      <Filters categories={Array.from(new Set(projects.map(project => project.category)))}>
        {projects.map(
          ({id, name, category, summary, previews, stack, challenge, approach, outcome, demo, repository}) => (
            <article
              key={id}
              id={id}
              className={'project reveal' + (previews.length > 1 ? ' gallery-project' : '')}
              data-category={category}>
              <PreviewLink previews={previews} name={name}>
                <span className="screenshot">
                  <Image src={previews[0].src} alt={previews[0].alt} sizes="(max-width: 740px) 90vw, 560px" />
                </span>
              </PreviewLink>
              <div className="project-text">
                <h3>{name}</h3>
                <p>{summary}</p>
                <ul className="tags">
                  {stack.map(tool => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
                <div className="project-actions">
                  <details>
                    <summary className="inline-link">
                      <Plus size={16} />
                      <Minus size={16} /> Case study
                    </summary>
                    <dl>
                      <dt>Challenge</dt>
                      <dd>{challenge}</dd>
                      <dt>What I built</dt>
                      <dd>{approach}</dd>
                      <dt>Outcome</dt>
                      <dd>{outcome}</dd>
                    </dl>
                  </details>
                  <div className="demo-links">
                    {demo && (
                      <a
                        className="inline-link"
                        href={demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={'Live demo of ' + name}>
                        Live demo <ArrowUpRight size={16} />
                      </a>
                    )}
                    {repository && (
                      <a className="inline-link" href={repository} target="_blank" rel="noopener noreferrer">
                        GitHub <ArrowUpRight size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ),
        )}
      </Filters>
    </section>
  );
}
