import Image from "next/image";

type BrandLogoProps = {
  priority?: boolean;
};

export function BrandLogo({ priority = false }: BrandLogoProps) {
  return (
    <span className="brand-logo" role="img" aria-label="Digital Wave Services">
      <Image
        className="brand-logo-light"
        src="/digital-wave-services-logo.png"
        alt=""
        aria-hidden="true"
        width={1536}
        height={768}
        priority={priority}
      />
      <Image
        className="brand-logo-dark"
        src="/digital-wave-services-logo-dark.png"
        alt=""
        aria-hidden="true"
        width={1536}
        height={768}
      />
    </span>
  );
}
