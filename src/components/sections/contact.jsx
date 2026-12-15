import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import FadeIn from '../common/FadeIn';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const section = useRef(null);
  const visible = useInView(section);
  const address = useRef(null);
  const timer = useRef(null);
  const email = 'B.AaronSantoso@gmail.com';

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address.current);
      if (!document.execCommand('copy')) return;
      selection.removeAllRanges();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="chapter motion-scene" id="contact" ref={section} data-visible={visible}>
      <div className="contact-current" aria-hidden="true" />
      <div className="wrap contact-content">
        <FadeIn as="h2">Let's work <em>together</em></FadeIn>
        <div className="contact-details">
          <p>I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision.</p>
          <div>
            <p className="label">Email me directly:</p>
            <div className="email">
              <span ref={address}>{email}</span>
              <button onClick={handleCopy} aria-live="polite" data-copied={copied}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
          <div>
            <p className="label">Or connect with me:</p>
            <div className="socials">
              <a href="https://github.com/SalmonFlight" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/brayden-aaron-santoso/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
