import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "link" | "icon";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className"
> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border-0 bg-ink text-surface hover:opacity-90 disabled:bg-line-subtle disabled:text-subtle disabled:opacity-100",
  secondary:
    "border border-line bg-surface text-ink hover:bg-bg disabled:bg-line-subtle disabled:text-subtle disabled:border-line-subtle",
  danger:
    "border-2 border-ink bg-surface text-ink hover:bg-bg disabled:border-line disabled:text-subtle",
  link: "border-0 bg-transparent text-ink underline underline-offset-2 hover:text-secondary disabled:text-subtle",
  icon: "border border-line-subtle bg-surface text-ink hover:bg-bg disabled:text-subtle",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 rounded-lg text-sm",
  md: "h-11 px-[18px] rounded-[10px] text-[15px]",
  lg: "h-12 px-5 rounded-[10px] text-[15px]",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  fullWidth = false,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  const sizeClass =
    variant === "icon"
      ? "h-11 w-11 p-0 rounded-[10px]"
      : variant === "link"
        ? "min-h-11 px-3.5 rounded-[10px] text-[15px]"
        : SIZE_CLASSES[size];

  const classes = [
    "inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed",
    sizeClass,
    VARIANT_CLASSES[variant],
    fullWidth ? "w-full" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
