import * as React from "react";
import Image from "next/image";

const LOGO_SOURCES: Record<LogoVariant, string> = {
  light: "/Logo_PIVOTOR.png",
  dark: "/Logo_PIVOTOR.png",
};

type LogoVariant = "light" | "dark";

interface LogoProps extends Omit<
  React.ComponentProps<typeof Image>,
  "src" | "alt"
> {
  /** "light" for light backgrounds, "dark" for dark backgrounds (kept for API compatibility) */
  variant?: LogoVariant;
  /** Height in pixels; width scales to 130/40 ratio. Default 130×40 when omitted. */
  size?: number;
  /** Alt text for the logo. Default "Pivotor". */
  alt?: string;
}

const DEFAULT_WIDTH = 130;
const DEFAULT_HEIGHT = 40;

/**
 * Pivotor Logo - loads Logo_PIVOTOR.png from public.
 * Default 130×40px; when size is provided, height=size and width preserves 13/4 aspect ratio.
 */
export function Logo({
  variant = "light",
  size,
  alt = "Pivotor",
  className,
  style,
  ...props
}: LogoProps) {
  const logoSrc = LOGO_SOURCES[variant] ?? LOGO_SOURCES.light;
  const height = size ?? DEFAULT_HEIGHT;
  const width =
    size != null
      ? Math.round((height * DEFAULT_WIDTH) / DEFAULT_HEIGHT)
      : DEFAULT_WIDTH;

  return (
    <Image
      src={logoSrc}
      width={width}
      height={height}
      alt={alt}
      className={className}
      style={style}
      {...props}
    />
  );
}

export default Logo;
