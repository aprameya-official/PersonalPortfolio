import Bio from "./Bio";
import Portrait from "./Portrait";
import BtnLink from "@/components/elements/BtnLink";


const AboutMe = () => {
  return (
    <section id="about" className=" scroll-mt-[6rem] relative">
      <div className="flex items-center max-w-[516px] w-full text-32 font-medium">
        <h2>
          <a href="/#about" title="About">
            <span className="text-accent">#</span>about
          </a>
        </h2>
        <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
      </div>

      <div className="bio-layout">
        <div className="flex items-start flex-col space-y-4 lg:max-w-[515px] text-gray">
          <Bio />

          <div className="flex">
            <BtnLink href="/about" title="Read my full profile →" />
          </div>
        </div>

        <Portrait />
      </div>
    </section>
  );
};

export default AboutMe;
