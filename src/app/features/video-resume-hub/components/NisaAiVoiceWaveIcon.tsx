"use client";

import * as React from "react";
import { cn } from "@lib/utils";

const BAR = "absolute rounded-[10px]";

export type NisaAiVoiceWaveIconProps = {
  className?: string;
  animated?: boolean;
};

type VoiceFrame = 1 | 2 | 3 | 4 | 5 | 6;

const TICK_MS = 130;

function VoiceFrameBars({ frame }: { frame: VoiceFrame }) {
  const is2 = frame === 2;
  const is3 = frame === 3;
  const is4 = frame === 4;
  const is5 = frame === 5;

  return (
    <>
      <div
        className={cn(
          BAR,
          "left-1/4 right-[62.5%]",
          is5
            ? "top-[37.5%] bg-[#8c72ff] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[37.5%]"
            : is4
              ? "top-[43.75%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[37.5%]"
              : is3
                ? "top-[34.38%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[37.5%]"
                : is2
                  ? "top-[31.25%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[31.25%]"
                  : "top-[43.75%] bottom-[43.75%] bg-[#8c72ff]",
        )}
        data-name="bar1"
      />
      <div
        className={cn(
          BAR,
          "bg-[#8c72ff]",
          is3
            ? "inset-[43.75%_81.25%_43.75%_6.25%] shadow-[0px_0px_4px_0px_#8c72ff]"
            : is2
              ? "inset-[40.63%_81.25%_40.63%_6.25%] shadow-[0px_0px_4px_0px_#8c72ff]"
              : "inset-[43.75%_81.25%_43.75%_6.25%]",
        )}
        data-name="bar4"
      />
      <div
        className={cn(
          BAR,
          is5
            ? "inset-[34.38%_43.75%_37.5%_43.75%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff]"
            : is4
              ? "inset-[34.38%_43.75%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff]"
              : is3
                ? "inset-[28.13%_43.75%] bg-[#4e3aa6]"
                : is2
                  ? "inset-[18.75%_43.75%] bg-[#4e3aa6]"
                  : "inset-[43.75%] bg-[#8c72ff]",
        )}
        data-name="bar2"
      />
      <div
        className={cn(
          BAR,
          "left-[62.5%] right-1/4",
          is5
            ? "top-[37.5%] bg-[#8c72ff] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[37.5%]"
            : is4
              ? "top-[37.5%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[43.75%]"
              : is3
                ? "top-[37.5%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[34.38%]"
                : is2
                  ? "top-[31.25%] bg-[#4e3aa6] shadow-[0px_0px_4px_0px_#8c72ff] bottom-[31.25%]"
                  : "top-[43.75%] bottom-[43.75%] bg-[#8c72ff]",
        )}
        data-name="bar3"
      />
      <div
        className={cn(
          BAR,
          "bg-[#8c72ff]",
          is3
            ? "inset-[43.75%_6.25%_43.75%_81.25%] shadow-[0px_0px_4px_0px_#8c72ff]"
            : is2
              ? "inset-[40.63%_6.25%_40.63%_81.25%] shadow-[0px_0px_4px_0px_#8c72ff]"
              : "inset-[43.75%_6.25%_43.75%_81.25%]",
        )}
        data-name="bar5"
      />
    </>
  );
}

export function NisaAiVoiceWaveIcon({
  className,
  animated = true,
}: NisaAiVoiceWaveIconProps) {
  const [frame, setFrame] = React.useState<VoiceFrame>(1);
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const shouldAnimate = animated && !reduceMotion;

  React.useEffect(() => {
    if (!shouldAnimate) {
      setFrame(1);
      return;
    }
    const id = window.setInterval(() => {
      setFrame((f) => {
        const n = f + 1;
        return (n > 6 ? 1 : n) as VoiceFrame;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [shouldAnimate]);

  const activeFrame: VoiceFrame = shouldAnimate ? frame : 1;

  return (
    <div
      className={cn(
        "relative flex min-h-0 min-w-0 items-center justify-center overflow-hidden rounded-[32px]",
        className,
      )}
      data-name="Voice"
      aria-hidden
    >
      <div
        className="relative size-[32px] shrink-0 rounded-[32px]"
        data-name="Audio_wave"
      >
        <VoiceFrameBars frame={activeFrame} />
      </div>
    </div>
  );
}
