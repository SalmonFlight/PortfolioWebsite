import Layout from './components/layout/Layout';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Projects from './components/sections/projects';
import Skills from './components/sections/skills';
import Contributions from './components/sections/Contributions';
import Contact from './components/sections/contact';

export default function App() {
  return (
    <Layout>
      <Hero />
      <Projects />
      <div className="biography">
        <About />
        <Skills />
      </div>
      <Contributions />
      <Contact />
    </Layout>
  );
}
