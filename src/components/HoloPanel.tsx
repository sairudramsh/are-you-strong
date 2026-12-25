import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface HoloPanelProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
}

export function HoloPanel({
  children,
  className,
  as: Tag = "div",
}: HoloPanelProps) {
  return <Tag className={cn("holo-panel", className)}>{children}</Tag>;
}
