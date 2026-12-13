import harbour from '../../assets/harbour.webp';

export default function Hero() {
  return (
    <section className="hero">
      <img className="harbour" src={harbour} alt="" fetchPriority="high" />
      <div className="wrap intro">
        <p className="status">Open to opportunities</p>
        <h1>Aaron</h1>
        <div className="location">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.6" />
          </svg>
          Hong Kong
          <span>International Student</span>
        </div>
        <p className="role">Full-stack dev · Python/Django · Tailwind</p>
        <p>Open to internships of any kind, Winter or Summer start.</p>
        <div className="actions">
          <a href="#work" className="primary">View My Work</a>
          <a href="/Brayden_Aaron_Santoso_Resume.pdf" target="_blank"
            rel="noopener noreferrer" className="resume">
            Download Resume
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
