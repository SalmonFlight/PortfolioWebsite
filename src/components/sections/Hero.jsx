import FadeIn from '../common/FadeIn';

// A family of ellipses twisted around an inclined ring.
function Engraving() {
  return (
    <svg className="engraving" aria-hidden="true" viewBox="-285 -265 570 530"
      stroke="currentColor" strokeWidth="1" fill="none">
      <g transform="rotate(-32)">
        {Array.from({ length: 144 }, (_, index) => {
          const angle = index * 2 * Math.PI / 144;
          const x = 158 * Math.cos(angle);
          const y = 101 * Math.sin(angle);
          return (
            <ellipse key={index} rx="108" ry="49"
              transform={`translate(${x} ${y}) rotate(${index * 3.75 + 35})`} />
          );
        })}
      </g>
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="wrap hero">
      <div className="intro">
        <FadeIn>
          <p className="status label">Open to opportunities</p>
          <h1>Aaron <em>Hong Kong</em></h1>
        </FadeIn>
        <FadeIn delay={0.09}>
          <p className="student">International Student</p>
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
        </FadeIn>
      </div>
      <FadeIn className="art" delay={0.14}><Engraving /></FadeIn>
    </section>
  );
}
