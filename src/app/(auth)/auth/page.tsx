import type { Metadata } from "next";
import { AuthCodeForm } from "@/components/auth-code-form";

export const instant = false;

interface AuthPageProps {
  searchParams: Promise<{ mode?: string | string[] }>;
}

export async function generateMetadata({
  searchParams,
}: AuthPageProps): Promise<Metadata> {
  const { mode } = await searchParams;
  return { title: mode === "signup" ? "Sign up" : "Log in" };
}

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const { mode } = await searchParams;
  const authMode = mode === "signup" ? "signup" : "login";
  return <AuthCodeForm key={authMode} mode={authMode} />;
}
