export default function Bio({ extended = false }: { extended?: boolean }) {
  return (
    <div className="bio-copy">
      {extended ? (
        <>
          <p>
            I’m Aprameya Pattnaik, a software developer at Politikos. I work
            with clients to identify where their teams spend time looking for
            information and build AI agents around those workflows.
          </p>
          <p>
            My work involves retrieval-augmented generation (RAG). I build
            services that find passages relevant to a question and pass them to
            a language model as context for its answer.
          </p>
          <p>
            I’m especially interested in what happens when two sources disagree.
            That’s a design problem as much as an engineering one. I want the
            person reading an answer to see the evidence and know when to
            question it.
          </p>
        </>
      ) : (
        <>
          <p>
            My interest in software started in childhood. I wanted to know what
            happened between clicking a button and seeing the result on screen.
          </p>
          <p>
            I studied Computer Science Engineering at Siksha ‘O’ Anusandhan
            University in Bhubaneswar. Today, I work across backend services and
            interface design, with a particular interest in how people verify
            answers from AI systems.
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
