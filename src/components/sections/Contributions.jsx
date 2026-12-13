// src/components/sections/Contributions.jsx
import FadeIn from '../common/FadeIn';

const Contributions = () => {
  const contributions = [
    {
      id: 1,
      title: "Futsal Competition Coordinator",
      organization: "Annual Inter-School Sports Event",
      description: "Coordinated the inter-school futsal tournament, managing match schedules across multiple competing schools. Negotiated fixture times with school representatives to find slots that worked for everyone, handled last-minute rescheduling, and kept coaches and teams informed throughout the event.",
      icon: "⚽",
      year: "2023",
    },
    {
      id: 2,
      title: "Futsal Competition Coordinator",
      organization: "Annual Inter-School Sports Event",
      description: "Returned for a second year to run the tournament, this time with a larger pool of schools. Refined the scheduling process based on the previous year's friction points, coordinated referees and venue bookings, and acted as the main point of contact for all participating schools on match days.",
      icon: "🏆",
      year: "2024",
    },
  ];

  return (
    <section className="wrap chapter" id="contributions">
      <FadeIn className="heading">
          <h2>
            Leadership & Contributions
          </h2>
          <p>
            Organizing events and coordinating across teams.
          </p>
      </FadeIn>

      <div>
        {contributions.map((item, index) => (
          <FadeIn key={item.id} delay={index * 0.1} className="entry">
            <div>
              <div className="label meta">
                <span>{item.icon}</span>
                <span>{item.year}</span>
              </div>
              <h3>{item.title}</h3>
              <p className="subtitle">{item.organization}</p>
            </div>
            <p>{item.description}</p>
          </FadeIn>
        ))}
      </div>
    </section>
  );
};

export default Contributions;
