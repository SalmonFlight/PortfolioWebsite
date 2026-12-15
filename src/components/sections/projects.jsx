import { useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import useReducedMotion from '../common/useReducedMotion';
import FadeIn from '../common/FadeIn';
import './projects.css';

function projectNumber(index) {
  return `#${String(index + 1).padStart(2, '0')}`;
}

function Artwork({ index, className }) {
  return <span className={className} style={{ backgroundPositionX: `${index * 50}%` }} />;
}

function WorkPreview({ projects, selected }) {
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 190, damping: 27 });
  const y = useSpring(0, { stiffness: 190, damping: 27 });

  function moveArtwork(event) {
    if (reduced || event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 28);
    y.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 28);
  }

  function resetArtwork() {
    x.set(0);
    y.set(0);
  }

  return (
    <div className="work-preview" aria-hidden="true">
      <div className="work-mat" onPointerMove={moveArtwork} onPointerLeave={resetArtwork}>
        <div className="work-frame">
          {projects.map((project, index) => (
            <div key={project.id} className="work-registration" data-selected={selected === index}>
              <span>{projectNumber(index)}</span>
              <span>{project.year}</span>
            </div>
          ))}
          <div className="work-drift">
            <motion.div className="work-tracking" style={{ x: reduced ? 0 : x, y: reduced ? 0 : y }}>
              {projects.map((project, index) => (
                <div key={project.id} className="work-slide" data-selected={selected === index}>
                  <Artwork index={index} className="work-art" />
                </div>
              ))}
            </motion.div>
          </div>
        </div>
        <div className="work-ticks">
          {projects.map((project, index) => <span key={project.id} data-selected={selected === index} />)}
        </div>
      </div>
    </div>
  );
}

function Project({ project, index, open, onToggle, onPreview, onReset }) {
  const panel = `project-${project.id}`;

  return (
    <article className="work-row" data-open={open}>
      <h3>
        <button className="work-trigger" aria-expanded={open} aria-controls={panel}
          onClick={onToggle}
          onPointerEnter={event => event.pointerType === 'mouse' && onPreview()}
          onPointerLeave={event => event.pointerType === 'mouse' && onReset()}
          onFocus={event => event.currentTarget.matches(':focus-visible') && onPreview()}
          onBlur={onReset}>
          <span className="work-number">{projectNumber(index)}</span>
          <span className="project-name">{project.title}</span>
          <span className="work-kind">{project.subtitle}</span>
          <span className="work-year">{project.year}</span>
          <span className="work-plus" aria-hidden="true" />
        </button>
      </h3>
      <div id={panel} inert={!open} className="work-panel">
        <div className="work-panel-clip">
          <div className="work-illustration" aria-hidden="true">
            <Artwork index={index} className="work-art" />
          </div>
          <div className="story">
            <h4>Overview</h4>
            <p>{project.overview}</p>
            <h4>Outcomes</h4>
            <p>{project.outcomes}</p>
            <h4>Tech Stack</h4>
            <ul className="stack">
              {project.tech.map(tech => <li key={tech}>{tech}</li>)}
            </ul>
            <div className="project-links">
              {project.githubLink !== "#" && (
                <a href={project.githubLink} target="_blank" rel="noopener noreferrer">View on GitHub →</a>
              )}
              {project.liveLink !== "#" && (
                <a href={project.liveLink} target="_blank" rel="noopener noreferrer">Live Demo →</a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

const Projects = () => {
  const [open, setOpen] = useState([0]);
  const [previewed, setPreviewed] = useState(null);
  const projects = [
    {
      id: 1,
      title: "BillShare",
      subtitle: "Django Web Application",
      overview: "A Django application for splitting shared bills fairly. A host creates a room with a short join code, others request to join, and each member logs what they ordered. The app computes everyone's share including proportional tax and tip, and tracks who has paid. Features weighted item splits, guest members without accounts, and full mobile responsiveness.",
      tech: ["Django", "Python", "Tailwind CSS", "SQLite", "JavaScript"],
      outcomes: "Built from scratch with a per-object permission model, proportional cost allocation with exact rounding, and an account-less guest system with data claiming.",
      liveLink: "#",
      githubLink: "https://github.com/SalmonFlight/BillShare",
      year: "2026",
      icon: "🧾",
    },
    {
      id: 2,
      title: "Fitness Progress Tracker",
      subtitle: "Django Web Application",
      overview: "A production-ready Django application for gym-goers to log workouts with precision (sets, reps, weight), automatically track personal records (PRs), and monitor progress through an intuitive dashboard. Features workout drafting, dark/light theme toggle, and full mobile responsiveness.",
      tech: ["Django", "Python", "Tailwind CSS", "SQLite", "JavaScript"],
      outcomes: "Built from scratch with full user authentication, auto-detection of PRs, and a clean, responsive UI.",
      liveLink: "#",
      githubLink: "https://github.com/SalmonFlight/Fitness-Progress-Tracker",
      year: "2026",
      icon: "🏋️",
    },
    {
      id: 3,
      title: "Expense Tracker CLI",
      subtitle: "Python CLI Application",
      overview: "A command-line expense tracker built in Python. Users add expenses with amount, category, description, and date, then browse them paginated or filtered by category. Data persists to a JSON file between sessions.",
      tech: ["Python", "JSON", "Standard Library"],
      outcomes: "Built entirely with the standard library, no external dependencies. Covers file I/O, JSON serialization, input validation, and pagination.",
      liveLink: "#",
      githubLink: "https://github.com/SalmonFlight/CLIExpenseTracker",
      year: "2026",
      icon: "💰",
    },
  ];

  return (
    <section className="wrap chapter work-index" id="work">
      <FadeIn className="heading">
        <h2>Featured <em>Work</em></h2>
        <p>Full-stack applications built from scratch, not tutorials.</p>
      </FadeIn>
      <div className="work-desk">
        <div className="work-list">
          {projects.map((project, index) => (
            <Project key={project.id} project={project} index={index}
              open={open.includes(index)}
              onToggle={() => setOpen(current => current.includes(index)
                  ? current.filter(item => item !== index)
                  : [...current, index])}
              onPreview={() => setPreviewed(index)}
              onReset={() => setPreviewed(current => current === index ? null : current)}
            />
          ))}
        </div>
        <WorkPreview projects={projects} selected={previewed ?? open.at(-1) ?? 0} />
      </div>
    </section>
  );
};

export default Projects;
