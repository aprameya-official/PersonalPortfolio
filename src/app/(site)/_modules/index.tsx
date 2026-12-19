import Projects from "./Projects";
import AboutMe from "./AboutMe";
import Hacktoberfest from "./Hacktoberfest";
import Contacts from "./Contacts";

export default function Home() {
  return <>
    <section className="intro" id="home">
      <div>
        <p className="eyebrow">Software developer · Hyderabad, India</p>
        <h1>Aprameya<br/>Pattnaik<span>.</span></h1>
        <p className="lead">At <strong>Politikos</strong>, I build AI agents that help teams find answers in their documents. I work across retrieval, security and interface design.</p>
        <div className="links"><a className="action" href="#projects">View projects ↓</a><a href="https://github.com/aprameya-official">GitHub ↗</a><a href="https://www.linkedin.com/in/aprameya-pattnaik-a27943174/">LinkedIn ↗</a></div>
      </div>
      <svg className="sculpture" viewBox="-240 -240 480 480" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25">
        {Array.from({length:108},(_,i) => (
          <ellipse key={i} cx="112" rx="91" ry="48" transform={`rotate(${i*360/108}) rotate(${i*5} 112 0)`}/>
        ))}
      </svg>
    </section>
    <Projects />
    <AboutMe />
    <Hacktoberfest />
    <Contacts />
  </>;
}
