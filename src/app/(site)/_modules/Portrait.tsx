import { Img } from "@/components/elements";

export default function Portrait() {
  return (
    <figure className="portrait">
      <div className="portrait-frame">
        <Img
          src="/images/about-me.webp"
          alt="Aprameya Pattnaik"
          width="900"
          height="1010"
        />
      </div>
      <figcaption>
        <span aria-hidden>~/</span>about-me<span aria-hidden>.webp</span>
      </figcaption>
    </figure>
  );
}
