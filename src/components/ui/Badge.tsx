import * as React from "react"
import { cn } from "../../lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        {
          "border-transparent bg-primary-focus text-white hover:bg-primary": variant === "default",
          "border-transparent bg-surface2 text-text hover:bg-border": variant === "secondary",
          "border-transparent bg-red text-white hover:bg-red/80": variant === "destructive",
          "text-text border-border": variant === "outline",
          "border-transparent bg-green text-white": variant === "success",
          "border-transparent bg-yellow text-background": variant === "warning",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
