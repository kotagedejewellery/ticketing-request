import * as React from "react"
import { cn } from "cn"
import { ChevronDownIcon } from "lucide-react"

import { controlClasses } from "@/components/ui/input"

function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <span className="relative block w-full">
      <select
        data-slot="native-select"
        className={cn(controlClasses, "h-11 cursor-pointer appearance-none truncate pr-10", className)}
        {...props}
      />
      <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-[1.125rem] -translate-y-1/2 text-muted-foreground" />
    </span>
  )
}

export { NativeSelect }
