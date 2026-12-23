export default function Experience() {
  return (
    <section className="flight-experience" aria-labelledby="experience-heading">
      <h2 id="experience-heading">Experience</h2>
      <h3>Software Engineering Intern</h3>
      <p className="experience-company">BLINK Art Gallery · Hong Kong</p>
      <p className="flight-project-kind"><time dateTime="2026-12">Dec 2026</time> – Present</p>
      <ul>
        <li>Developing a Django and React billing platform for occupancy-based utility cost allocation, payment tracking, and outstanding balances.</li>
        <li>Building a Django and React attendance platform for about 10 staff, with location-verified clock-ins, automated work-hour and lateness calculations, leave requests, and a manager dashboard.</li>
        <li>Developing a digital asset management platform using Django and Backblaze B2, with searchable artwork metadata, file previews, and role-based access.</li>
      </ul>
    </section>
  );
}
