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
    "I work with teams across Politikos to build and integrate AI agents tailored to each client’s needs. I’ve also implemented retrieval-augmented generation (RAG) to make clients’ day-to-day operations more efficient.",
};

const mastercard: Milestone = {
  date: "Jul – Aug 2024",
  title: "Cybersecurity Virtual Experience Program",
  organisation: "Mastercard · Forage job simulation",
  detail:
    "In this simulation, I helped identify and report phishing threats. I identified teams that needed more security training and introduced courses and procedures for them.",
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
