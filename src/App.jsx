import { useEffect, useRef, useState } from 'react';
import { projects } from './projectCatalog';
import About from './components/sections/About';
import Experience from './components/sections/Experience';
import Skills from './components/sections/skills';
import Contributions from './components/sections/Contributions';
import Contact from './components/sections/contact';
import Footer from './components/layout/footer';
import BlackHole from './BlackHole';
import Descent from './Descent';
import Archive from './Archive';
import useFlightNavigation from './useFlightNavigation';

import './orbit.css';

const sections = [
  { id: 'about', title: 'About', Content: About },
  { id: 'skills', title: 'Skills', Content: Skills },
  { id: 'contributions', title: 'Leadership & Contributions', Content: Contributions },
  { id: 'contact', title: 'Contact', shelfTitle: 'Contact me!', Content: Contact },
];

const experience = { id: 'experience', title: 'Experience', Content: Experience };
const projectStops = projects.map((project, index) => ({
  ...project, id: 'project-' + project.id, logNumber: index + 1,
}));
const shelves = [experience, ...projectStops, ...sections];
const destinations = [['experience', 'Experience'], ['work', 'Projects'], ...sections.map(({ id, title }) => [id, title])];

function ProjectLog({ project }) {
  return (
    <article className="flight-project">
      <p className="orbit-kicker">Mission log / {String(project.logNumber).padStart(2, '0')}</p>
      <h2>{project.title}</h2>
      {project.logNumber === 1 && <p>Featured Work · Full-stack applications built from scratch, not tutorials.</p>}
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

function renderStop(stop) {
  const Content = stop.Content;
  return Content ? <Content /> : <ProjectLog project={stop} />;
}

export default function App() {
  const [archive, setArchive] = useState(() => {
    const mode = new URLSearchParams(location.search).get('view');
    return mode !== '3d';
  });
  const lastJourney = useRef(null);
  const pendingScroll = useRef(null);
  const { navigate, directFlight } = useFlightNavigation(archive);

  useEffect(() => {
    if (archive) return;
    const pending = pendingScroll.current;
    pendingScroll.current = null;
    if (pending && pending.top !== null) {
      window.scrollTo({ top: pending.top, behavior: 'instant' });
      return;
    }
    const id = location.hash.slice(1);
    if (!id) return;
    const frame = requestAnimationFrame(() => {
      (document.getElementById(id + '-stop') ?? document.getElementById(id))?.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [archive]);

  function chooseMode(nextArchive) {
    if (archive === nextArchive) return;
    const url = new URL(location.href);
    if (nextArchive) {
      lastJourney.current = { top: window.scrollY, hash: url.hash };
      url.searchParams.set('view', 'index');
      url.hash = 'arrival';
    } else {
      pendingScroll.current = { top: lastJourney.current?.top ?? 0 };
      url.searchParams.set('view', '3d');
      url.hash = lastJourney.current?.hash ?? 'arrival';
    }
    history.replaceState(history.state, '', url);
    setArchive(nextArchive);
  }

  if (archive) {
    return (
      <div className="orbit" data-view="index">
        <Archive projects={projectStops} experience={experience} sections={sections}
          renderProject={project => <ProjectLog project={project} />}
          onJourney={() => chooseMode(false)} />
      </div>
    );
  }

  return (
    <div className="orbit" data-view="3d" onClick={navigate}>
      <header className="orbit-header">
        <a className="orbit-brand" href="#arrival">Aaron</a>
        <nav aria-label="Portfolio" className="orbit-nav">
          {destinations.map(([id, name]) => <a key={id} href={'#' + (id === 'work' ? id : id + '-stop')}>{name}</a>)}
        </nav>
        <div className="orbit-mode" role="group" aria-label="Portfolio view">
          <button type="button" aria-pressed="true" onClick={() => chooseMode(false)}>3D journey</button>
          <button type="button" onClick={() => chooseMode(true)}>Project index</button>
        </div>
      </header>
      <main>
        <Descent paused={false} directFlight={directFlight} stops={shelves} renderStop={renderStop}>
        <section className="orbit-arrival">
          <div className="orbit-visual"><BlackHole paused={false} /></div>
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
