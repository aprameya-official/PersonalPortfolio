import Bio from "../../_modules/Bio";
import Portrait from "../../_modules/Portrait";

export default function AboutMe() {
  return (
    <section>
      <h1 className="text-32 font-medium">
        <span className="text-accent">/</span>about
      </h1>
      <div className="bio-layout">
        <Bio extended />
        <Portrait />
      </div>
    </section>
  );
}
