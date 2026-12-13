import { useState } from 'react';
import { motion } from 'framer-motion';
import useReducedMotion from '../common/useReducedMotion';
import FadeIn from '../common/FadeIn';

function Project({ project, index }) {
  const [open, setOpen] = useState(index === 0);
  const reduced = useReducedMotion();
  const panel = `project-${project.id}`;

  return (
    <article className="project">
      <h3>
        <button className="project-toggle" aria-expanded={open} aria-controls={panel}
          onClick={() => setOpen(!open)}>
          <span className="number">#{String(index + 1).padStart(2, '0')}</span>
          <span className="project-name">{project.title}</span>
          <span className="project-kind">{project.subtitle}</span>
          <span className="year">{project.year}</span>
          <span className="plus" aria-hidden="true" />
        </button>
      </h3>
      <motion.div id={panel} inert={!open} className="panel"
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.42, ease: [0.22, 0.78, 0.24, 1] }}>
        <div className="spread">
          <div className="plate" style={{ backgroundPositionX: `${index * 50}%` }} aria-hidden="true" />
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
      </motion.div>
    </article>
  );
}

const Projects = () => {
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
    <section className="wrap chapter" id="work">
      <FadeIn className="heading">
        <h2>Featured <em>Work</em></h2>
        <p>Full-stack applications built from scratch, not tutorials.</p>
      </FadeIn>
      {projects.map((project, index) => (
        <Project key={project.id} project={project} index={index} />
      ))}
    </section>
  );
};

export default Projects;
