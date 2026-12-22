export default function Bio({ extended = false }: { extended?: boolean }) {
  return (
    <div className="bio-copy">
      {extended ? (
        <>
          <p>
            I’m a software developer at Politikos. My work starts with
            understanding how a client’s team operates and what they need
            an AI agent to do. I work with colleagues across disciplines to
            integrate those agents into the client’s applications.
          </p>
          <p>
            I also implement retrieval-augmented generation (RAG) systems.
            These systems give a language model relevant information from
            the business to use when generating a response.
          </p>
          <p>
            I’m particularly interested in how to set safe limits on what an
            agent can do and how to keep applications responsive as more
            people use them.
          </p>
        </>
      ) : (
        <>
          <p>
            As a kid, I wanted to know how my favourite apps worked under the
            hood. I’m still curious about what keeps them fast and reliable
            when millions of people use them at once.
          </p>
          <p>
            I studied Computer Science Engineering at Siksha ‘O’ Anusandhan
            University in Bhubaneswar. Today, I use Python and TypeScript to
            build web applications and developer tools. I enjoy designing the
            interface as much as writing the services behind it.
          </p>
          <p>
            I learn best by building with unfamiliar tools and working with
            people who approach a problem differently. That’s what draws me to
            new teams and open-source projects.
          </p>
        </>
      )}
    </div>
  );
}
