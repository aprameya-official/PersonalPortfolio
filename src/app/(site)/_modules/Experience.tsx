import { mastercardCertificate } from "@/constants/education";

type Milestone = {
  date: string;
  title: string;
  organisation?: string;
  detail: string;
  certificate?: string;
};

const politikos: Milestone = {
  date: "Aug 2026 – Present",
  title: "Software Developer",
  organisation: "Politikos",
  detail:
    "I develop Python-based AI agents and retrieval-augmented generation (RAG) systems for client workflows. I work with cross-functional teams on Next.js web applications, API testing and AWS deployments.",
};

const mastercard: Milestone = {
  date: "Jul – Aug 2024",
  title: "Cybersecurity Virtual Experience Program",
  organisation: "Mastercard · Forage job simulation",
  detail:
    "I completed Mastercard’s Cybersecurity Job Simulation on Forage. I designed a mock phishing email and analysed simulated campaign results to identify teams that would benefit from targeted security awareness training.",
  certificate: mastercardCertificate,
};

const roles = [politikos, mastercard];
const milestones: Milestone[] = [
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
      "I contributed to Hacktoberfest in 2020 and 2021.",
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
          href="https://www.linkedin.com/in/aprameyapattnaik/details/experience/"
          target="_blank"
          rel="noopener noreferrer"
        >
          View on LinkedIn ↗
        </a>
      </div>
      <ol className="timeline">
        {(extended ? milestones : roles).map(
          ({ date, title, organisation, detail, certificate }) => (
            <li key={date}>
              <span className="code-label text-accent">{date}</span>
              <div>
                <h3
                  tabIndex={-1}
                  data-search={organisation && title + " · " + organisation}
                >
                  {title}
                </h3>
                {organisation && (
                  <span className="block mt-1 text-sm font-medium">
                    {organisation}
                  </span>
                )}
                <p>{detail}</p>
                {certificate && (
                  <a
                    className="inline-block mt-3 text-sm text-accent hover:underline"
                    href={certificate}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View certificate (PDF) ↗
                  </a>
                )}
              </div>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}
