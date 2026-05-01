import { notFound } from "next/navigation";
import { OnboardingPreviewClient } from "./OnboardingPreviewClient";

export default function OnboardingPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <OnboardingPreviewClient />;
}
