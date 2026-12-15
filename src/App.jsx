import { useRef } from 'react';
import { useInView } from 'framer-motion';
import Layout from './components/layout/Layout';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Projects from './components/sections/projects';
import Skills from './components/sections/skills';
import Contributions from './components/sections/Contributions';
import Contact from './components/sections/contact';

export default function App() {
  const biography = useRef(null);
  const biographyVisible = useInView(biography);
  return (
    <Layout>
      <Hero />
      <Projects />
      <div className="biography motion-scene" ref={biography} data-visible={biographyVisible}>
        <div className="bio-current" aria-hidden="true" />
        <About />
        <Skills />
      </div>
      <Contributions />
      <Contact />
    </Layout>
  );
}
