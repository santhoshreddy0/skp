"use client";

export interface QuestionHeadingProps {
  text: string;
  className?: string;
}

export function QuestionHeading({
  text,
  className = "",
}: QuestionHeadingProps) {
  return (
    <h1
      className={`text-center font-[family-name:var(--font-lexend)] text-lg font-semibold leading-tight tracking-[-0.02em] text-[#001a32] laptop:text-xl ${className}`}
    >
      {text}
    </h1>
  );
}
