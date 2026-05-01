import { redirect } from "next/navigation";

/** Legacy URL; use `/onboarding`. */
export default function ObRedirectPage() {
  redirect("/onboarding");
}
