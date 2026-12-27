import Image from 'next/image';
import {ArrowUpRight} from 'lucide-react';
import {projects} from '../data/projects';
import {LoanSketch} from './LoanSketch';
import {PreviewLink} from './PreviewLink';

export function Projects() {
  return (
    <section className="projects" id="portfolio" aria-labelledby="projects-title" tabIndex={-1}>
      <div className="wrap">
        <h2 id="projects-title" data-lines>
          Selected projects
        </h2>
      </div>
      {projects.map(({id, name, summary, previews, stack, challenge, approach, outcome, demo, repository}) => (
        <article key={id} id={id} className={'wrap project ' + (previews.length > 1 ? 'racks' : 'screen')}>
          <div className="project-head">
            <h3 data-lines>{name}</h3>
            <p className="summary">{summary}</p>
            <ul className="tags" aria-label="Built with">
              {stack.map(tool => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
            {(demo || repository) && (
              <div className="project-links">
                {demo && (
                  <a
                    className="button secondary"
                    href={demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={'Live demo of ' + name}>
                    Live demo <ArrowUpRight size={18} className="go" />
                  </a>
                )}
                {repository && (
                  <a
                    className="button secondary"
                    href={repository}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name + ' on GitHub'}>
                    GitHub <ArrowUpRight size={18} className="go" />
                  </a>
                )}
              </div>
            )}
          </div>
          <div className="project-visual">
            {previews.map((preview, index) => (
              <PreviewLink key={index} previews={previews} name={name} start={index}>
                <span className="frame" data-resolve={previews.length > 1 ? '' : undefined}>
                  <Image
                    src={preview.src}
                    alt={preview.alt}
                    // The transfer tool is shown close up, so it needs more pixels than the space it takes.
                    sizes={
                      previews.length > 1
                        ? '(max-width: 760px) 46vw, 25vw'
                        : `(max-width: 980px) 92vw, ${id === 'transfers' ? 110 : 62}vw`
                    }
                  />
                </span>
              </PreviewLink>
            ))}
          </div>
          <dl className="case">
            <div>
              <dt>Challenge</dt>
              <dd>{challenge}</dd>
            </div>
            <div>
              <dt>What I built</dt>
              <dd>{approach}</dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd>{outcome}</dd>
            </div>
          </dl>
          {id === 'calculator' && <LoanSketch />}
        </article>
      ))}
    </section>
  );
}
