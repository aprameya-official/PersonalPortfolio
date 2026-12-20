import Img from "@/components/elements/Img";

export default function Hacktoberfest() {
  return (
    <section id="hacktoberfest" className="scroll-mt-[6rem]">
      <div className="flex items-center max-w-[516px] mb-6">
        <h2 className="text-32 font-medium">
          <span className="text-accent">#</span>hacktoberfest
        </h2>
        <div className="h-px flex-1 bg-accent ml-3" />
      </div>
      <div className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-24 font-medium mb-3">
            Open source · 2020 &amp; 2021
          </h3>
          <p className="text-gray">
            Hacktoberfest introduced me to working on a shared codebase. Over
            two editions, I learned to read unfamiliar code, explain my
            decisions and respond to feedback from maintainers.
          </p>
          <div className="flex flex-wrap gap-2 mt-5">
            <a
              className="action compact"
              href="https://github.com/aprameya-official"
            >
              GitHub profile ↗
            </a>
            <a className="action compact" href="https://dev.to/apremeya">
              DEV profile ↗
            </a>
          </div>
        </div>
        <a href="https://dev.to/apremeya">
          <Img
            src="/images/hacktoberfest.webp"
            width="1440"
            height="714"
            previewSizes="(min-width: 1024px) 400px, (min-width: 768px) 738px, calc(100vw - 30px)"
            className="w-full h-auto rounded-2xl"
            alt="Aprameya Pattnaik’s DEV profile with Hacktoberfest completion years and community badges"
          />
        </a>
      </div>
    </section>
  );
}
