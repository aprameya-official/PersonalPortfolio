import Link from "next/link";
export default function AboutMe({full=false}: {full?:boolean}) {
  return <section className="band split" id="about">
    <div><p className="eyebrow">Background</p>{full ? <h1>About me</h1> : <h2>About me</h2>}</div>
    <div className="story">
      <p>I’m a software developer at Politikos in Hyderabad. I take AI agents from the first search query to the interface a client uses every day.</p>
      <p>I use Python and FastAPI to connect agents to the right sources and check which documents each user can access. On the front end, I use TypeScript and Next.js to make the results easy to review.</p>
      {full && <p>I also deploy these services to the cloud and monitor their performance. When a response feels slow, I want to know where the time went, from the first search to the moment the answer appears on screen.</p>}
      <dl id="skills">
        <div><dt>AI systems</dt><dd>AI agents, retrieval-augmented generation (RAG), access controls</dd></div>
        <div><dt>Development</dt><dd>Python, FastAPI, TypeScript, React, Next.js</dd></div>
        <div><dt>Education</dt><dd>B.Tech in Computer Science and Engineering, Siksha ‘O’ Anusandhan University · 2025</dd></div>
      </dl>
      {!full && <Link href="/about">More about me →</Link>}
    </div>
  </section>;
}
