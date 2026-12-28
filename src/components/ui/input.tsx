import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/** Shared by every text-entry control so they look and respond the same. */
export const controlClasses =
  "w-full min-w-0 rounded-lg border border-input bg-background px-3.5 text-base text-foreground transition-colors duration-150 outline-none placeholder:text-[#706c62] hover:border-foreground focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(controlClasses, "h-11", className)}
      {...props}
    />
  )
}

export { Input }
