import { credentials, education } from "@/constants/education";

export default function Education() {
  return (
    <section id="education" className="scroll-mt-[6rem]">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h2 className="text-32 font-medium">
          <a href="#education">
            <span className="text-accent">#</span>education
          </a>
        </h2>
        <a
          className="code-label text-sm text-accent hover:underline"
          href="#certifications"
        >
          certifications ({credentials.length}) ↓
        </a>
      </div>
      <ol className="ml-1 border-l border-gray">
        {education.map(({ school, period, program, grade, url }) => (
          <li key={school} className="relative pl-6 pb-7 last:pb-0">
            <span
              aria-hidden
              className="absolute -left-[5px] top-[6px] h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-primary"
            />
            <div className="flex flex-wrap gap-x-4 justify-between text-[13px] code-label leading-5 text-accent">
              <span>{period}</span>
              <span>{grade}</span>
            </div>
            <h3 className="font-semibold text-lg leading-snug my-1">
              <a
                className="hover:text-accent"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {school}{" "}
                <span className="text-sm text-accent" aria-hidden>
                  ↗
                </span>
              </a>
            </h3>
            <p className="text-gray text-[15px] leading-6">{program}</p>
          </li>
        ))}
      </ol>
      <div id="certifications" className="pt-14 scroll-mt-20">
        <div className="flex flex-wrap items-baseline gap-x-5 justify-between mb-5">
          <h2 className="font-medium text-24">
            <a href="#certifications">
              <span className="text-accent">#</span>certifications
            </a>
          </h2>
          <a
            className="text-sm text-accent hover:underline"
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.linkedin.com/in/aprameya-pattnaik-a27943174/details/certifications/"
          >
            View on LinkedIn ↗
          </a>
        </div>
        <p className="text-gray mb-6 max-w-[62ch] leading-7">
          Alongside my degree, I explored cloud infrastructure and cybersecurity
          through courses and job simulations.
        </p>
        <ul className="border-b border-gray">
          {credentials.map(
            ({ title, issuer, url, date, expires, id, topic, guide }) => (
              <li
                key={url}
                data-guide={guide}
                data-topic={topic}
                className="credential flex items-center gap-3 border-t border-gray"
              >
                <button
                  type="button"
                  className="grid flex-1 text-left gap-x-3 sm:grid-cols-[6rem_1fr] items-center py-4 leading-snug"
                >
                  <span className="code-label text-gray text-xs sm:text-[13px]">
                    {date ?? id}
                  </span>
                  <span>
                    <span className="credential-title block font-medium">
                      {title}
                    </span>
                    <span className="block text-sm text-gray mt-1">
                      {issuer}
                      {expires && " · Expires " + expires}
                    </span>
                  </span>
                </button>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    id
                      ? "Issuer of " + title + " — " + issuer
                      : (url.endsWith(".pdf") ? "PDF of " : "View ") +
                        title +
                        " credential"
                  }
                  className="action compact"
                >
                  {id ? "Issuer" : url.endsWith(".pdf") ? "PDF" : "View"} ↗
                </a>
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  );
}
