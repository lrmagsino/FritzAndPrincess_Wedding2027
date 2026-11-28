import { asset } from "@/lib/assets";

interface WeddingLogoProps {
  /** `light` artwork is for burgundy backgrounds, `default` for ivory backgrounds. */
  tone?: "light" | "default";
  className?: string;
  style?: React.CSSProperties;
}

const sources = {
  light: { src: "/brand/princess-fritz-logo-light.png", w: 431, h: 709 },
  default: { src: "/brand/princess-fritz-logo.png", w: 431, h: 709 },
} as const;

export function WeddingLogo({ tone = "light", className, style }: WeddingLogoProps) {
  const s = sources[tone];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(s.src)}
      width={s.w}
      height={s.h}
      alt="Fritz & Princess intertwined F and P monogram."
      className={className}
      style={style}
      decoding="async"
    />
  );
}
