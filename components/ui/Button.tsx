import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  children: ReactNode;
}

const VARIANTS = {
  primary: "bg-ink text-cream hover:bg-ink/90 focus-visible:ring-accent",
  secondary:
    "bg-surface text-ink border border-line hover:border-ink-soft/50 focus-visible:ring-ink/30",
} as const;

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3
                  text-sm font-semibold transition active:scale-[0.98]
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                  focus-visible:ring-offset-cream
                  disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100
                  ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
