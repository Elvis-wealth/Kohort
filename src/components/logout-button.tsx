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
      // Full page load resets the auth form to the email step; a soft
      // router navigation can restore the cached "Enter your code" step.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/auth?mode=login";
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
