"use client";
import { ButtonHTMLAttributes, forwardRef } from "react";
import Image from "next/image";
import { cn } from "@lib/utils";

export interface PreferencesButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  state?: "normal" | "hover";
  className?: string;
}

export const PreferencesButton = forwardRef<
  HTMLButtonElement,
  PreferencesButtonProps
>(({ state = "normal", className = "", children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "bg-[#e8e3ff] border-[#8c72ff] border-[1.5px] border-solid",
        "content-stretch flex gap-[10px] items-center justify-center",
        "px-[18px] py-[9px] rounded-[27.391px]",
        "text-[#8c72ff] text-[14px] font-medium",
        "transition-colors",
        state === "hover" ? "bg-[#ddd6ff]" : "hover:bg-[#ddd6ff]",
        className,
      )}
      style={{
        fontFamily: "var(--font-lexend), sans-serif",
      }}
      {...props}
    >
      {/* Talena AI Icon */}
      <div className="relative shrink-0 size-[24px]">
        <Image
          src="/Talena-AI-Icon.svg"
          alt="Talena AI"
          width={24}
          height={24}
          className="flex-shrink-0"
          unoptimized
        />
      </div>
      {/* Text */}
      <div className="flex flex-col font-medium justify-center leading-[0] relative shrink-0 text-[#8c72ff] text-[14px] text-center">
        <p className="leading-[normal] whitespace-pre-wrap">
          {children || "My Preferences"}
        </p>
      </div>
    </button>
  );
});

PreferencesButton.displayName = "PreferencesButton";

export default PreferencesButton;
