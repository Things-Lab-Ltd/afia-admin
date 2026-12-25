import { cn } from "@/components/ui/cn";

// Wordmark: "afia" with a marigold dot. `tone="light"` for dark backgrounds.
export default function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("font-display font-semibold tracking-tight", tone === "dark" ? "text-brand-800" : "text-white", className)}>
      afia<span className={tone === "dark" ? "text-marigold-500" : "text-marigold-400"}>.</span>
    </span>
  );
}
