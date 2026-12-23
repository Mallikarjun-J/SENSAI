import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Shared app-wide navigation back button with uniform style, sizing, and icon. */
export default function BackButton({
  href,
  label = "Back",
  className = "",
  labelClassName = "",
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      asChild
      className={cn(
        "w-fit shrink-0 gap-1.5 border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white",
        className
      )}
    >
      <Link href={href}>
        <ArrowLeft className="h-3.5 w-3.5" />
        <span className={labelClassName}>{label}</span>
      </Link>
    </Button>
  );
}
