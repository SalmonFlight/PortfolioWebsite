// src/App.jsx
import Layout from './components/layout/Layout';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Projects from './components/sections/projects';
import Skills from './components/sections/skills';
import Contributions from './components/sections/Contributions';
import Contact from './components/sections/contact';

function App() {
  return (
    <Layout>
      <Hero />
      <Projects />
      <About />
      <Skills />
      <Contributions />
      <Contact />
    </Layout>
  );
}

export default App;
