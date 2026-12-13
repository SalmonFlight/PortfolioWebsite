// src/components/sections/skills.jsx
import FadeIn from '../common/FadeIn';

const Skills = () => {
  const skillCategories = [
    {
      name: "Languages",
      skills: ["Python", "C++", "C", "Java", "JavaScript", "SQL"],
    },
    {
      name: "Frameworks & Libraries",
      skills: ["Django", "Tailwind CSS", "Bootstrap", "React (Currently Learning)"],
    },
    {
      name: "Tools & Infrastructure",
      skills: ["Git", "GitHub", "Vercel"],
    },
  ];

  return (
    <section id="skills" className="wrap chapter">
        <div className="split">
          <FadeIn>
            <h2>Skills</h2>
            <p className="mt-3">
              My tech stack.
            </p>
          </FadeIn>

          <div className="grid sm:grid-cols-3 gap-8">
            {skillCategories.map((category, column) => (
                <div key={category.name} className="skill-column">
                  <h3 className="label">
                    {category.name}
                  </h3>
                  <div className="mt-3 space-y-1.5">
                    {category.skills.map((skill, row) => (
                      <FadeIn key={skill} className="text-ink" delay={column * 0.07 + row * 0.05}>
                        {skill}
                      </FadeIn>
                    ))}
                  </div>
                </div>
            ))}
          </div>
        </div>
    </section>
  );
};

export default Skills;
