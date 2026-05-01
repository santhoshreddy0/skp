/**
 * Zero state component for job updates
 * Displays when there are no applied or saved jobs
 */

import { useRouter } from "next/navigation";
import { cn } from "@lib/utils";

interface JobUpdatesZeroStateProps {
  isLaptop: boolean;
}

export function JobUpdatesZeroState({ isLaptop }: JobUpdatesZeroStateProps) {
  const router = useRouter();

  const handleStartApplying = () => {
    router.push("/matches");
  };

  return (
    <div
      className="absolute left-1/2 top-[calc(50%+13px)] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
      style={{ zIndex: 20 }}
    >
      {/* Title and Description Group */}
      <div className="flex flex-col items-center gap-[8px] mb-[40px]">
        {/* Title - Positioned at y=468, centered horizontally */}
        <h1
          className="font-bold leading-[normal] relative shrink-0 text-[#001a32] text-center whitespace-pre-wrap text-[24px] w-[222px] h-[33px]"
          style={{
            fontFamily: "var(--font-lexend), sans-serif",
            lineHeight: "30px",
          }}
        >
          Job Updates
        </h1>

        {/* Description - Laptop-first: responsive width, desktop: fixed width */}
        <p
          className="font-normal leading-[normal] relative shrink-0 text-[#001a32] text-center whitespace-pre-wrap text-[20px] w-full max-w-[943px] px-4 2k:w-[943px] 2k:h-[25px] 2k:px-0"
          style={{
            fontFamily: "var(--font-lexend), sans-serif",
            lineHeight: "25px",
          }}
        >
          Start applying to roles and your job updates will appear here as your
          journey unfolds.
        </p>
      </div>

      {/* CTA Button - Positioned at y=574, width=312, height=64 */}
      <button
        onClick={handleStartApplying}
        className="bg-[#46e9d9] content-stretch flex h-[64px] items-center justify-center px-[42px] py-[15px] rounded-[15px] w-[312px] hover:bg-[#46e9d9]/90 transition-colors"
      >
        <p
          className="font-medium leading-[normal] relative shrink-0 text-[18px]"
          style={{
            fontFamily: "var(--font-lexend), sans-serif",
            lineHeight: "22.5px",
            color: "#001a32",
          }}
        >
          Start Applying
        </p>
      </button>
    </div>
  );
}
