import React from "react";
import { cn } from "@/lib/utils";

interface NeonCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "cyan" | "purple" | "lime" | "default";
  glow?: boolean;
}

export function NeonCard({ children, className, variant = "default", glow = false, ...props }: NeonCardProps) {
  const variants = {
    cyan: "border-primary/50 shadow-[0_0_15px_rgba(0,229,255,0.1)]",
    purple: "border-secondary/50 shadow-[0_0_15px_rgba(255,45,149,0.1)]",
    lime: "border-[#a6ff00]/50 shadow-[0_0_15px_rgba(166,255,0,0.1)]",
    default: "border-border shadow-lg"
  };

  const glowStyles = glow ? "shadow-[0_0_20px_rgba(0,229,255,0.3)] border-primary" : "";

  return (
    <div 
      className={cn(
        "rounded-lg border bg-card/80 backdrop-blur-sm p-6 text-card-foreground transition-all duration-300 hover:bg-card/90",
        variants[variant],
        glowStyles,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
