// src/components/layout/footer.jsx
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer>
      <div className="wrap">
        <div className="flex flex-wrap justify-between gap-4">
          <p>
            © {currentYear} Aaron. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="https://github.com/SalmonFlight" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/brayden-aaron-santoso/" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
