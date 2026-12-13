import FadeIn from '../common/FadeIn';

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
    <section className="chapter" id="work">
      <FadeIn className="wrap heading">
        <h2>Featured <em>Work</em></h2>
        <p>Full-stack applications built from scratch, not tutorials.</p>
      </FadeIn>
      {projects.map((project, index) => (
        <article key={project.id} className="wrap entry">
          <FadeIn className="project-title">
            <p className="label meta">
              <span>#{String(index + 1).padStart(2, '0')}</span>
              <span>{project.year}</span>
            </p>
            <h3>{project.title}</h3>
            <p className="subtitle">{project.subtitle}</p>
            <div className="stack">
              <h4>Tech Stack</h4>
              {project.tech.map(tech => <span key={tech}>{tech}</span>)}
            </div>
          </FadeIn>
          <FadeIn className="story" delay={0.12}>
            <h4>Overview</h4>
            <p>{project.overview}</p>
            <h4>Outcomes</h4>
            <p>{project.outcomes}</p>
            <div className="flex flex-wrap gap-6 mt-6">
              {project.githubLink !== "#" && (
                <a href={project.githubLink} target="_blank" rel="noopener noreferrer">View on GitHub →</a>
              )}
              {project.liveLink !== "#" && (
                <a href={project.liveLink} target="_blank" rel="noopener noreferrer">Live Demo →</a>
              )}
            </div>
          </FadeIn>
        </article>
      ))}
    </section>
  );
};

export default Projects;
