"use client";

import Image from "next/image";
import { ONBOARDING_PIVOTOR_LOGO_SRC } from "../../constants/onboarding-brand-assets";

const LOGO_WIDTH = 130;
const LOGO_HEIGHT = 40;

export function PivotorLogo({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative flex h-10 w-[130px] shrink-0 items-center justify-center ${className}`}
      aria-label="Pivotor"
    >
      <Image
        src={ONBOARDING_PIVOTOR_LOGO_SRC}
        alt="Pivotor"
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        className="h-10 w-auto max-w-[130px] object-contain object-center"
        priority
        sizes="130px"
      />
    </div>
  );
}
