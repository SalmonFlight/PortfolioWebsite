import { useEffect, useRef, useState } from 'react';

const email = 'B.AaronSantoso@gmail.com';

export default function Contact() {
  const [status, setStatus] = useState('');
  const address = useRef(null);
  const reset = useRef(null);

  useEffect(() => () => clearTimeout(reset.current), []);

  async function copyEmail() {
    clearTimeout(reset.current);
    try {
      await navigator.clipboard.writeText(email);
      setStatus('Copied!');
    } catch {
      const selection = window.getSelection();
      if (selection && address.current) {
        const range = document.createRange();
        range.selectNodeContents(address.current);
        selection.removeAllRanges();
        selection.addRange(range);
        setStatus('Email selected. Use your device’s copy command.');
      } else {
        setStatus('Select the email address to copy it.');
      }
    }
    reset.current = window.setTimeout(() => setStatus(''), 2800);
  }

  return (
    <section className="wrap chapter" id="contact" aria-labelledby="contact-heading">
      <h2 id="contact-heading">Contact me!</h2>
      <div className="contact-email-line">
        <span ref={address}>{email}</span>
        <button type="button" onClick={copyEmail} aria-label="Copy email address">Copy</button>
      </div>
      <span className={status ? 'contact-copy-status' : 'orbit-sr-only'} role="status">{status}</span>
      <ul className="contact-links">
        <li><a href="https://www.linkedin.com/in/brayden-aaron-santoso/"
          target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        <li><a href="https://github.com/SalmonFlight"
          target="_blank" rel="noopener noreferrer">GitHub</a></li>
      </ul>
    </section>
  );
}
