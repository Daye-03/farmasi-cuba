
import Image from "next/image";

interface FarmasiLogoProps {
  width?: number;
  height?: number;
  className?: string;
}

export function FarmasiLogo({
  width = 48,
  height = 48,
  className,
}: FarmasiLogoProps) {
  return (
    <Image
      src="/logo/Farmasi-Symbol.png"
      alt="Farmasi"
      width={width}
      height={height}
      style={{ height: "auto" }}
      className={className}
      style={{ width: "auto", height: "auto" }}
      priority
    />
  );
}
