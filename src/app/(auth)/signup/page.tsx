import type { Metadata } from "next";
import { AuthCodeForm } from "@/components/auth-code-form";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignupPage() {
  return <AuthCodeForm mode="signup" />;
}
