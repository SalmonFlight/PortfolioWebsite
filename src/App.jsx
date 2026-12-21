import { useEffect, useState } from 'react';
import { projects } from './projectCatalog';
import About from './components/sections/About';
import Skills from './components/sections/skills';
import Contributions from './components/sections/Contributions';
import Contact from './components/sections/contact';
import Footer from './components/layout/footer';
import BlackHole from './BlackHole';
import Descent from './Descent';
import useFlightNavigation from './useFlightNavigation';

import './orbit.css';

const sections = [
  { id: 'about', title: 'About', Content: About },
  { id: 'skills', title: 'Skills', Content: Skills },
  { id: 'contributions', title: 'Leadership & Contributions', Content: Contributions },
  { id: 'contact', title: 'Contact', Content: Contact },
  { id: 'relativity', title: 'Time dilation', Content: Relativity },
];

const shelves = [...projects.map(project => ({ ...project, id: 'project-' + project.id })), ...sections];
const destinations = [['work', 'Projects'], ...sections.map(({ id, title }) => [id, title])];

function Relativity() {
  const [planet, setPlanet] = useState('miller');
  return (
    <section id="relativity" className="wrap orbit-relativity" aria-labelledby="relativity-title">
      <div>
        <p className="orbit-kicker">Interstellar / Time dilation</p>
        <h2 id="relativity-title">Two clocks, one hour.</h2>
        <p>Compare one hour at two locations in the film’s scenario.</p>
        <div className="orbit-toggle" role="group" aria-label="Location">
          <button aria-pressed={planet === 'miller'} onClick={() => setPlanet('miller')}>Miller’s planet</button>
          <button aria-pressed={planet === 'earth'} onClick={() => setPlanet('earth')}>Earth</button>
        </div>
      </div>
      <dl className="orbit-clocks" aria-live="polite">
        <div><dt>Local elapsed time</dt><dd>1 hour</dd></div>
        <div><dt>Earth elapsed time</dt><dd>{planet === 'miller' ? '≈ 7 years' : '1 hour'}</dd></div>
      </dl>
    </section>
  );
}

function ProjectLog({ project, index }) {
  return (
    <article className="flight-project">
      <p className="orbit-kicker">Mission log / 0{index + 1}</p>
      <h2>{project.title}</h2>
      {index === 0 && <p>Featured Work · Full-stack applications built from scratch, not tutorials.</p>}
      <p className="flight-project-kind">{project.subtitle} · {project.year}</p>
      <div className="orbit-log-body">
        <h3>Overview</h3><p>{project.overview}</p>
        <h3>Outcomes</h3><p>{project.outcomes}</p>
        <h3>Tech Stack</h3>
        <ul>{project.tech.map(item => <li key={item}>{item}</li>)}</ul>
        <div className="orbit-actions">
          {project.githubLink !== '#' && <a href={project.githubLink} target="_blank"
            rel="noopener noreferrer">View on GitHub →</a>}
          {project.liveLink !== '#' && <a href={project.liveLink} target="_blank"
            rel="noopener noreferrer">Live Demo →</a>}
        </div>
      </div>
    </article>
  );
}

function renderStop(stop, index) {
  const Content = stop.Content;
  return Content ? <Content /> : <ProjectLog project={stop} index={index} />;
}

export default function App() {
  const [paused, setPaused] = useState(false);
  const navigate = useFlightNavigation(paused);

  useEffect(() => {
    const id = location.hash.slice(1);
    if (!id) return;
    const frame = requestAnimationFrame(() => {
      (document.getElementById(id + '-stop') ?? document.getElementById(id))?.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="orbit" onClick={navigate}>
      <header className="orbit-header">
        <a className="orbit-brand" href="#arrival">Aaron</a>
        <nav aria-label="Portfolio" className="orbit-nav">
          {destinations.map(([id, name]) => <a key={id} href={'#' + (id === 'work' ? id : id + '-stop')}>{name}</a>)}
        </nav>
        <button className="orbit-motion" onClick={() => setPaused(value => !value)}
          aria-pressed={paused}>{paused ? 'Resume motion' : 'Pause motion'}</button>
      </header>
      <main>
        <Descent paused={paused} stops={shelves} renderStop={renderStop}>
        <section className="orbit-arrival">
          <div className="orbit-visual"><BlackHole paused={paused} /></div>
          <div className="wrap orbit-intro">
            <p className="orbit-kicker">Open to opportunities</p>
            <h1>Aaron</h1>
            <p className="orbit-role">Full-stack dev · Python/Django · Tailwind</p>
            <p>Hong Kong · International Student</p>
            <p>Open to internships of any kind, Winter or Summer start.</p>
            <div className="orbit-actions">
              <a className="orbit-primary" href="#work">View My Work <span aria-hidden="true">↘</span></a>
              <a href="/Brayden_Aaron_Santoso_Resume.pdf" target="_blank"
                rel="noopener noreferrer">Download Resume</a>
            </div>
          </div>
          <div className="orbit-caption" aria-hidden="true">Scroll to enter / Gargantua</div>
        </section>
        </Descent>
      </main>
      <Footer />
    </div>
  );
}
