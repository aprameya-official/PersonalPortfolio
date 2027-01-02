/* eslint-disable @next/next/no-img-element */
import { CSSProperties, useState } from "react";

interface Props {
  src: string;
  alt: string;
  className?: string;
  draggable?: boolean;
  altImg?: string;
  width: string;
  height: string;
  style?: CSSProperties;
  title?: string;
  /** Display width for the portfolio previews exported at 384, 768 and 1440px. */
  previewSizes?: string;
}

const Img: React.FC<Props> = ({
  src,
  alt = "",
  className,
  draggable = false,
  altImg = "/icons/ap.svg",
  width,
  height,
  style,
  title,
  previewSizes,
}) => {
  const [isError, setIsError] = useState(false);
  const onError = () => {
    setIsError(true);
  };

  return (
    <img
      loading={src.startsWith("/images/") ? "lazy" : undefined}
      decoding="async"
      fetchPriority={previewSizes ? "low" : undefined}
      title={title}
      draggable={draggable}
      onError={onError}
      alt={alt}
      width={width}
      height={height}
      style={style}
      sizes={previewSizes && src.endsWith(".webp") && !src.endsWith("-full.webp") && !isError ? "auto, " + previewSizes : undefined}
      srcSet={
        previewSizes && src.endsWith(".webp") && !src.endsWith("-full.webp") && !isError
          ? [384, 768, 1440]
              .map((width) => {
                const url =
                  width === 1440
                    ? src
                    : src.replace(/\.webp$/, "-" + width + ".webp");
                return url + " " + width + "w";
              })
              .join(", ")
          : undefined
      }
      src={isError || !src ? altImg : src}
      className={["select-none", className].join(" ")}
    />
  );
};

export default Img;
