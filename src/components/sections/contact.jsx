// src/components/sections/contact.jsx
import { useState } from 'react';
import FadeIn from '../common/FadeIn';

const Contact = () => {
  const [copied, setCopied] = useState(false);
  const email = 'B.AaronSantoso@gmail.com';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="wrap chapter" id="contact">
        <div className="closing">
          <FadeIn as="h2">Let's work together</FadeIn>
          <p>
            I'm always open to discussing new projects, creative ideas, or
            opportunities to be part of your vision.
          </p>

          <FadeIn className="contact-details" delay={0.16}>
            <div>
              <p>Email me directly:</p>
              <div className="flex flex-wrap items-center gap-4">
                <span>
                  {email}
                </span>
                <button
                  onClick={handleCopy}
                  aria-live="polite"
                  data-copied={copied}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div>
              <p>Or connect with me:</p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="https://github.com/SalmonFlight"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/brayden-aaron-santoso/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </FadeIn>
        </div>
    </section>
  );
};

export default Contact;
