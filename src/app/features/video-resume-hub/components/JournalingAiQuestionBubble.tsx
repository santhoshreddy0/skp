"use client";

import * as React from "react";

export type JournalingAiQuestionBubbleProps = {
  question: string | null;
};

export function JournalingAiQuestionBubble({
  question,
}: JournalingAiQuestionBubbleProps) {
  const text = question?.trim() ?? "";
  if (!text) return null;

  return (
    <div
      className="flex w-full shrink-0 flex-col items-start justify-center pr-3"
      data-node-id="16589:1598"
      data-name="Talena AI Chat 1 Frame"
    >
      <div
        className="flex w-full min-w-0 items-start justify-center rounded-br-[20px] rounded-tl-[20px] rounded-tr-[20px] px-5 py-4"
        style={{
          backgroundColor: "var(--color-background-ai-subtle, #ede9ff)",
        }}
        data-node-id="16589:1599"
        data-name="Talena AI Chat 1"
      >
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col justify-center font-be-vietnam-pro text-sm font-medium not-italic leading-0 tracking-[-0.28px]">
          <p
            className="text-left text-sm font-medium leading-[1.4] tracking-[-0.28px]"
            style={{ color: "var(--color-text-ai-dark, #4e3aa6)" }}
          >
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}
