import { Img } from "@/components/elements";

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
            I contributed to four projects in 2020. In 2021, maintainers merged
            four of my pull requests, including Python changes for Dynamic
            Portfolio and documentation for Flipkart Clone.
          </p>
          <div className="flex flex-wrap gap-x-6 mt-4 underline underline-offset-4">
            <a
              className="py-3"
              href="https://github.com/ArshadAman/dynamic_portfolio/pull/8"
            >
              Dynamic Portfolio ↗
            </a>
            <a
              className="py-3"
              href="https://github.com/ArshadAman/FlipkartClone/pull/2"
            >
              Flipkart Clone ↗
            </a>
            <a className="py-3" href="https://dev.to/apremeya">
              DEV profile ↗
            </a>
          </div>
        </div>
        <a href="https://dev.to/apremeya">
          <Img
            src="/images/hacktoberfest.webp"
            width="1595"
            height="790"
            className="w-full h-auto border border-gray"
            alt="Aprameya Pattnaik’s DEV profile with Hacktoberfest completion years and community badges"
          />
        </a>
      </div>
    </section>
  );
}
