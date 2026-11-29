import * as React from "react";
import { cn } from "@/lib/cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
  size?: "default" | "lg" | "sm" | "icon";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[var(--mn-primary)] text-white hover:bg-[var(--mn-primary-hover)] shadow-sm",
  secondary:
    "bg-[var(--mn-soft-green)] text-[var(--mn-dark-text)] hover:bg-[#dce9dc]",
  outline:
    "border border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)]/50",
  ghost:
    "bg-transparent text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)]/60",
  danger:
    "bg-[var(--mn-danger)] text-white hover:bg-[#9c3025] shadow-sm",
  accent:
    "bg-[var(--mn-warm-accent)] text-[var(--mn-dark-text)] hover:bg-[#d69942] font-semibold shadow-sm",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "min-h-11 px-4 py-2.5 text-sm",
  lg: "min-h-13 px-6 py-3.5 text-base",
  sm: "min-h-10 px-3 py-2 text-xs",
  icon: "h-11 w-11 p-0",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
