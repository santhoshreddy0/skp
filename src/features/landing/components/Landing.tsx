"use client";
import Button from "@components/ui/Button";
import type { LandingData } from "../types";
export default function Landing({ initial }: { initial: LandingData }) {
  return (
    <section className="space-y-4">
      <h1 className="text-4xl font-bold">{initial.hero}</h1>
      <Button>Get started</Button>
    </section>
  );
}
