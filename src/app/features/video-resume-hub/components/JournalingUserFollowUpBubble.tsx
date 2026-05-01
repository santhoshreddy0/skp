"use client";

import * as React from "react";

export type JournalingUserFollowUpBubbleProps = {
  children: React.ReactNode;
};

export function JournalingUserFollowUpBubble({
  children,
}: JournalingUserFollowUpBubbleProps) {
  return (
    <div
      className="flex w-full shrink-0 flex-col items-end pl-3"
      data-node-id="16589:1676"
      data-name="Julia Chat 1 Frame"
    >
      <div
        className="flex w-full items-center justify-center rounded-bl-[16px] rounded-tl-[16px] rounded-tr-[16px] p-[12px]"
        style={{
          backgroundColor: "var(--color-background-soft, #f4f4f4)",
        }}
        data-node-id="16589:1677"
        data-name="Julia Chat 1"
      >
        <div
          className="relative flex min-h-0 min-w-0 w-full flex-1 flex-col justify-center font-be-vietnam-pro text-sm font-light italic leading-0 tracking-[0]"
          data-node-id="16589:1678"
        >
          <p
            className="text-left leading-[1.4]"
            style={{ color: "var(--color-text-primary, #001a32)" }}
          >
            {children}
          </p>
        </div>
      </div>
    </div>
  );
}
