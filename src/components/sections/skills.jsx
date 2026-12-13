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
      <FadeIn>
        <div className="split">
          <div className="lg:col-span-1">
            <h2>Skills</h2>
            <p className="mt-3">
              My tech stack.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            {skillCategories.map((category, index) => (
              <FadeIn key={category.name} delay={index * 0.1}>
                <div>
                  <h3 className="label">
                    {category.name}
                  </h3>
                  <div className="mt-3 space-y-1.5">
                    {category.skills.map((skill) => (
                      <div key={skill} className="text-ink">
                        {skill}
                      </div>
                    ))}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </FadeIn>
    </section>
  );
};

export default Skills;
