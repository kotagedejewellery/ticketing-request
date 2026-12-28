import { cn } from "cn";
import Image from "next/image";

/** The logo file is a square with wide black margins; this shows only the lockup. Place it on black. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("relative block aspect-[16/9] overflow-hidden bg-shell", className)}>
      <Image src="/logo.png" alt="KotaGede Jewellery" fill sizes="320px" className="object-cover object-[50%_46%]" priority />
    </span>
  );
}
