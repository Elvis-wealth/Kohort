import type { Metadata } from "next";
import { AuthCodeForm } from "@/components/auth-code-form";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return <AuthCodeForm mode="login" />;
}
