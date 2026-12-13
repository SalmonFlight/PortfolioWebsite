export default function Footer() {
  return (
    <footer className="wrap">
      <p>© {new Date().getFullYear()} Aaron. All rights reserved.</p>
      <div className="socials">
        <a href="https://github.com/SalmonFlight" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/brayden-aaron-santoso/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
      <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}>↑</button>
    </footer>
  );
}
