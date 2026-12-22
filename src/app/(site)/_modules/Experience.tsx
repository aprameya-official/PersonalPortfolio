const politikos = {
  date: "Aug 2026 – Present",
  title: "Software Developer · Politikos · Full-time",
  detail:
    "I work with business and engineering teams to build AI agents around clients’ day-to-day tasks. I use retrieval-augmented generation (RAG) so agents can draw on each client’s own information when answering questions.",
};

const mastercard = {
  date: "Jul – Aug 2024",
  title: "Mastercard Cybersecurity Virtual Experience Program · Forage",
  detail:
    "In this simulation, I identified and reported phishing threats, assessed which teams needed more support and developed security training for them.",
};

const roles = [politikos, mastercard];
const milestones = [
  politikos,
  {
    date: "2021 – 2025",
    title: "B.Tech · Computer Science Engineering",
    detail:
      "I graduated from Siksha ‘O’ Anusandhan University in Bhubaneswar, where I explored cloud infrastructure and cybersecurity alongside my degree.",
  },
  mastercard,
  {
    date: "2020 & 2021",
    title: "Hacktoberfest",
    detail:
      "I completed Hacktoberfest twice, first while I was still at school in Bhadrak. It was my introduction to open-source development.",
  },
];

export default function Experience({ extended = false }: { extended?: boolean }) {
  const id = extended ? "my-journey" : "experience";
  return (
    <section id={id} className="scroll-mt-28">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className="text-32 font-medium">
          <a href={"#" + id}>
            <span className="text-accent">#</span>experience
          </a>
        </h2>
        <a
          className="text-sm text-accent hover:underline"
          href="https://www.linkedin.com/in/aprameya-pattnaik-a27943174/details/experience/"
          target="_blank"
          rel="noopener noreferrer"
        >
          View on LinkedIn ↗
        </a>
      </div>
      <ol className="timeline">
        {(extended ? milestones : roles).map(({ date, title, detail }) => (
          <li key={date}>
            <span className="code-label text-accent">{date}</span>
            <div>
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
