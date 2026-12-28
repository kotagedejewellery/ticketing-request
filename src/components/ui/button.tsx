import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[#35332c] active:bg-[#4a473e]",
        outline:
          "border-input bg-background hover:bg-muted active:bg-border aria-expanded:bg-muted",
        ghost: "hover:bg-muted active:bg-border aria-expanded:bg-muted",
        destructive:
          "bg-destructive text-white hover:bg-[#93201a] active:bg-[#7a1a15]",
        "destructive-outline":
          "border-input bg-background text-destructive hover:border-destructive hover:bg-destructive-soft",
      },
      size: {
        default: "h-11 px-[1.125rem]",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
