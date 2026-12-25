import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import BlackHole from './BlackHole';
import Footer from './components/layout/footer';
import covers from './assets/studies.webp';
import './archive.css';

const anchor = id => '#' + (id === 'work' || id === 'arrival' ? id : id + '-stop');
const readRoute = () => location.hash.slice(1).replace(/-stop$/, '') || 'arrival';
const ease = [.22, 1, .36, 1];

function IndexHeader({ route, entries, onJourney }) {
  const menu = useRef(null);

  useEffect(() => {
    function close() {
      menu.current.open = false;
    }
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  return (
    <header className="archive-header">
      <a className="archive-brand" href="#arrival" aria-label="Aaron, home">Aaron<span aria-hidden="true">.</span></a>
      <div className="archive-header-actions">
        <button className="archive-journey" type="button" onClick={onJourney}>3D journey <span aria-hidden="true">↗</span></button>
        <details className="archive-menu" ref={menu} onKeyDown={event => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary').focus();
          }
        }}>
          <summary><span className="archive-menu-icon" aria-hidden="true">⠿</span><span>Menu</span></summary>
          <nav aria-label="Project index">
            {entries.map(({ id, title }) => (
              <a key={id} href={anchor(id)} aria-current={route === id ? 'page' : undefined}
                onClick={() => { menu.current.open = false; }}>
                {title}<span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}

function Arrival() {
  return (
    <div className="archive-intro">
      <p className="orbit-kicker archive-rise">Open to opportunities</p>
      <h1 className="archive-rise">Aaron</h1>
      <p className="archive-role archive-rise">Full-stack dev · Python/Django · Tailwind</p>
      <div className="archive-intro-meta archive-rise">
        <p>Hong Kong · International Student</p>
        <p>Open to internships of any kind, Winter or Summer start.</p>
      </div>
      <nav className="archive-doors archive-rise" aria-label="Explore the portfolio">
        <a href="#work"><span aria-hidden="true">→</span> Projects</a>
        <a href="#experience-stop"><span aria-hidden="true">→</span> Experience</a>
      </nav>
      <a className="archive-resume archive-rise" href="/Brayden_Aaron_Santoso_Resume.pdf" target="_blank"
        rel="noopener noreferrer">Download Resume <span aria-hidden="true">↗</span></a>
    </div>
  );
}

function ProjectIndex({ projects, renderProject, initialIndex }) {
  const [preview, setPreview] = useState(initialIndex);
  const [selected, setSelected] = useState(initialIndex);
  const details = useRef(null);
  const active = projects[preview];
  const reduced = useReducedMotion();

  function openProject(index) {
    setPreview(index);
    setSelected(index);
    details.current.showModal();
  }

  return (
    <section className="archive-work" aria-labelledby="archive-work-title">
      <figure className="archive-plate" aria-hidden="true">
        <div className="archive-plate-frame">
          <AnimatePresence initial={false}>
            <motion.div key={active.id} className="archive-plate-art"
              style={{ backgroundImage: 'url(' + covers + ')',
                backgroundPositionX: (preview * 100 / Math.max(1, projects.length - 1)) + '%' }}
              initial={reduced ? false : { opacity: 0, scale: 1.045 }}
              animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : .32, ease }} />
          </AnimatePresence>
        </div>
        <figcaption><span>Mission log {String(preview + 1).padStart(2, '0')}</span><span>{active.year}</span></figcaption>
      </figure>
      <div className="archive-directory">
        <div className="archive-list-title archive-rise">
          <h1 id="archive-work-title">Projects</h1><span aria-label={projects.length + ' projects'}>
            {String(projects.length).padStart(2, '0')}
          </span>
        </div>
        <p className="archive-rise">Full-stack applications built from scratch, not tutorials.</p>
        <ul className="archive-list">
          {projects.map((project, index) => (
            <li key={project.id} className="archive-rise" style={{ '--row': index }}>
              <button type="button" aria-haspopup="dialog" onPointerEnter={() => setPreview(index)}
                onFocus={() => setPreview(index)} onClick={() => openProject(index)}>
                <span className="archive-row-title">{project.title}</span>
                <span className="archive-row-meta">{project.subtitle}</span>
                <span className="archive-row-arrow" aria-hidden="true">↗</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog className="archive-dialog" ref={details} aria-label={projects[selected].title}>
        <form method="dialog"><button type="submit" aria-label="Close project">Close ×</button></form>
        {renderProject(projects[selected])}
      </dialog>
    </section>
  );
}

function IndexScreen({ route, focusScreen, children }) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  return (
    <motion.div className="archive-screen" data-screen={route} ref={focusScreen}
      tabIndex={-1} inert={!present}
      initial={reduced ? false : { opacity: 0, y: 17, clipPath: 'inset(0 0 7% 0)' }}
      animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
      exit={reduced ? { opacity: 1 } : { opacity: 0, y: -15, clipPath: 'inset(7% 0 0 0)' }}
      transition={{ duration: reduced ? 0 : .38, ease }}>
      {children}
    </motion.div>
  );
}

export default function Archive({ projects, experience, sections, renderProject, onJourney }) {
  const [hashRoute, setHashRoute] = useState(readRoute);
  const moveFocus = useRef(false);
  const projectIndex = projects.findIndex(project => project.id === hashRoute);
  const entries = [{ id: 'arrival', title: 'Home' }, { id: 'work', title: 'Projects' }, experience, ...sections];
  const route = projectIndex >= 0 ? 'work' : entries.find(entry => entry.id === hashRoute)?.id ?? 'arrival';
  const Content = entries.find(entry => entry.id === route)?.Content;

  useEffect(() => {
    function updateRoute() {
      moveFocus.current = true;
      setHashRoute(readRoute());
    }
    window.addEventListener('hashchange', updateRoute);
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);

  const focusScreen = useCallback(element => {
    if (!element) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (moveFocus.current) {
      element.focus({ preventScroll: true });
      moveFocus.current = false;
    }
  }, []);

  return (
    <div className="archive" data-route={route}>
      <div className="archive-space" aria-hidden="true"><BlackHole paused={false} /></div>
      <IndexHeader route={route} entries={entries} onJourney={onJourney} />
      <main className="archive-main">
        <AnimatePresence mode="wait">
          <IndexScreen key={hashRoute} route={route} focusScreen={focusScreen}>
            {route === 'arrival' && <Arrival />}
            {route === 'work' && <ProjectIndex projects={projects} renderProject={renderProject}
              initialIndex={Math.max(0, projectIndex)} />}
            {Content && <div className="archive-entry"><Content /></div>}
          </IndexScreen>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
