"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Logo } from "@components/ui/Logo";

function VerificationShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen w-full bg-white">
      <div className="flex min-h-screen w-full flex-col md:flex-row">
        <div
          className="hidden min-h-screen shrink-0 items-center justify-center overflow-hidden md:flex md:min-h-screen"
          style={{
            width: "33.333%",
            minWidth: "33.333%",
            background: "#F7F7F7",
            borderRadius: "10px",
          }}
          aria-hidden
        />
        <div
          className="h-20 shrink-0 rounded-b-2xl bg-[#F7F7F7] md:hidden"
          aria-hidden
        />
        <div className="flex min-h-0 flex-1 flex-col items-center justify-start overflow-y-auto bg-white px-4 py-6 sm:px-8 sm:py-12 md:justify-center">
          <div
            className="flex w-full flex-col items-center gap-5"
            style={{ maxWidth: "min(100%, 431px)" }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerificationSentPage() {
  const searchParams = useSearchParams();
  const email =
    (searchParams.get("email") ?? "").trim() || "you@yourcompany.com";

  return (
    <VerificationShell>
      <Logo variant="light" style={{ width: "130px", height: "40px" }} />

      <div
        className="mt-4 w-full max-w-[430px] rounded-[8px] border px-[18px] py-3 text-center"
        style={{ background: "#F3FFFE", borderColor: "#46E9D9" }}
      >
        <p
          className="font-[family-name:var(--font-lexend)] text-xs font-bold text-[#001A32]"
          style={{ letterSpacing: "-0.02em" }}
        >
          We&apos;ve emailed you a code
        </p>
        <p className="mt-2 font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4] text-[#001A32]">
          We sent a 6-digit code to <span className="font-bold">[{email}]</span>
          .
          <br />
          If you don&apos;t see the email, check your spam or junk folder.
        </p>
      </div>

      <div className="mt-6 flex w-full max-w-[430px] items-center justify-center gap-[6px]">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={`verification-code-slot-${idx}`}
            className="h-9 w-9 rounded-md border border-[#D7DFEA] bg-white"
            aria-hidden
          />
        ))}
      </div>

      <p className="mt-5 text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
        Didn&apos;t receive an email?{" "}
        <button
          type="button"
          className="font-bold underline decoration-solid"
          style={{ letterSpacing: "-0.02em" }}
        >
          Resend
        </button>
      </p>

      <p className="mt-2 text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
        By signing up, you agree to our{" "}
        <a href="#" className="underline">
          Terms
        </a>
        ,{" "}
        <a href="#" className="underline">
          Policies
        </a>{" "}
        and{" "}
        <a href="#" className="underline">
          Data Processing Addendum.
        </a>
      </p>
    </VerificationShell>
  );
}
