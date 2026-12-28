import * as React from "react"
import { cn } from "cn"

import { controlClasses } from "@/components/ui/input"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(controlClasses, "flex field-sizing-content min-h-28 resize-y py-2.5 leading-6", className)}
      {...props}
    />
  )
}

export { Textarea }
