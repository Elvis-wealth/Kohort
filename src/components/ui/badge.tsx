import type { ReactNode } from "react";

type BadgeVariant = "solid" | "grey" | "outline" | "outline-ink" | "dashed";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  strikethrough?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  solid: "bg-ink text-surface px-2.5 py-1",
  grey: "bg-fill text-strong px-2.5 py-1",
  outline: "border border-line text-muted px-[9px] py-[3px]",
  "outline-ink": "border border-ink text-ink px-[9px] py-[3px]",
  dashed: "border border-dashed border-faint text-secondary px-[9px] py-[3px]",
};

export function Badge({
  children,
  variant = "grey",
  strikethrough = false,
  className,
}: Readonly<BadgeProps>) {
  const classes = [
    "inline-flex items-center rounded-full text-[13px] font-semibold leading-none whitespace-nowrap",
    VARIANT_CLASSES[variant],
    strikethrough ? "line-through" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return <span className={classes}>{children}</span>;
}
