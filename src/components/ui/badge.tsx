const variants = {
  default: "bg-background text-muted",
  accent: "bg-accent-dim/30 text-accent",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  error: "bg-error/10 text-error",
  info: "bg-blue-500/10 text-blue-400",
} as const;

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: keyof typeof variants;
}) {
  return (
    <span
      className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded ${variants[variant]}`}
    >
      {children}
    </span>
  );
}
