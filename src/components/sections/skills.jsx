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
    <section id="skills" className="wrap profile">
      <FadeIn>
        <h2>Skills</h2>
        <p>My tech stack.</p>
      </FadeIn>
      <div>
        {skillCategories.map((category, column) => (
          <div key={category.name} className="skill-row">
            <h3>{category.name}</h3>
            <ul>
              {category.skills.map((skill, row) => (
                <FadeIn as="li" key={skill} delay={column * 0.04 + row * 0.035}>
                  {skill}
                </FadeIn>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;
