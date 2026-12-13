// src/components/sections/About.jsx
import FadeIn from '../common/FadeIn';

const About = () => {
  return (
    <section className="wrap chapter" id="about">
      <div className="split">
        <FadeIn as="h2">About</FadeIn>
        <div className="bio">

          <FadeIn as="p">
            I'm Aaron, a Computer Science student in Hong Kong who likes building
            things that actually work. Most of what I know came from breaking my
            own projects and figuring out why.
          </FadeIn>

          <FadeIn as="p">
            My core stack is Python and Django on the backend, with Tailwind on
            the frontend. I'm comfortable in C++ too, and I pick up whatever a
            project needs along the way.
          </FadeIn>

          <FadeIn as="p">
            Three of my projects are live: a bill splitter that handles
            proportional tax and tip, a gym tracker that logs personal records,
            and a small CLI expense tracker I built while first learning Python.
            None of them started from a tutorial: I designed the schemas, wrote
            the auth, and deployed them myself.
          </FadeIn>

          <FadeIn as="p">
            Outside of code, I'm learning Mandarin and can follow spoken Japanese.
            I'm looking for internships. Winter or Summer where
            I can gain new experiences and skills by learning from people who've been
            doing this longer than I have.
          </FadeIn>
        </div>
      </div>
    </section>
  );
};

export default About;
