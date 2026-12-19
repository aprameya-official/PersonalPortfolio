import Link from "next/link";
import { HTMLAttributeAnchorTarget } from "react";

interface Props {
  href: string;
  title: string;
  target?: HTMLAttributeAnchorTarget;
  rel?: string;
  className?: string;
}

const BtnLink = ({ href, title, target, rel = "", className }: Props) => {
  return (
    <Link
      href={href}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : rel}
      className={["action", className].join(" ")}
    >
      {title}
    </Link>
  );
};

export default BtnLink;
