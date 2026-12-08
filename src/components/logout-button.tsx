"use client";

import { useTransition } from "react";
import { Button } from "@/components/button";
import { signOutAction } from "@/features/onboarding/actions";

interface LogoutButtonProps {
  variant?: "primary" | "secondary";
  fullWidth?: boolean;
}

export function LogoutButton({
  variant = "secondary",
  fullWidth = false,
}: LogoutButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await signOutAction();
    });
  };

  return (
    <Button
      type="button"
      variant={variant}
      fullWidth={fullWidth}
      disabled={isPending}
      onClick={handleLogout}
    >
      {isPending ? "Logging out..." : "Log out"}
    </Button>
  );
}
