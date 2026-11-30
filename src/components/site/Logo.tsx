import Image from "next/image";

/**
 * The wordmark. `invert` is the version for dark backgrounds: a separate file
 * (cream frame and lettering, transparent inside, gold mark kept), because the
 * original's inside is opaque white and a CSS invert turns it into a white slab.
 */
export function Logo({
  className = "h-8 w-auto",
  invert = false,
  priority = !invert,
}: {
  className?: string;
  invert?: boolean;
  priority?: boolean;
}) {
  return (
    <Image
      src={invert ? "/images/floors-ng-logo-light.png" : "/images/floors-ng-logo.png"}
      alt="Floors NG — Floors Nigeria"
      width={350}
      height={70}
      className={className}
      priority={priority}
    />
  );
}
