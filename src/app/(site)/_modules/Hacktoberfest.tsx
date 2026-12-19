import { Img } from "@/components/elements";

export default function Hacktoberfest() {
  return <section id="hacktoberfest" className="band community">
    <div>
      <p className="eyebrow">Open source · 2020 &amp; 2021</p>
      <h2>Hacktoberfest</h2>
      <p>I completed Hacktoberfest twice, with seven accepted pull requests across the two years. My contributions included Number Guess Game and Morse Code.</p>
      <div className="links"><a href="https://github.com/search?q=author%3Aaprameya-official+is%3Apr+label%3Ahacktoberfest-accepted&type=pull">Pull requests ↗</a><a href="https://dev.to/apremeya">DEV profile ↗</a></div>
    </div>
    <a href="https://dev.to/apremeya"><Img src="/images/hacktoberfest.png" width="1595" height="790" alt="My DEV profile and community badges" /></a>
  </section>;
}
