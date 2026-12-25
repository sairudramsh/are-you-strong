import { redirect } from "next/navigation";

export default function OnboardingCharacterRedirect() {
  redirect("/characters");
}
