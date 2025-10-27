import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"

export interface IconHeadingProps {
  icon: React.ReactNode
  isIconRounded?: boolean
  text: string
  className?: string
  iconClassName?: string
  textClassName?: string
}

const IconHeading = React.forwardRef<HTMLDivElement, IconHeadingProps>(
  ({ icon, text, className, iconClassName, textClassName, isIconRounded = true }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex items-center gap-4", className)}
      >
        <div
          className={cn(
            "flex items-center justify-center p-1.5",
            isIconRounded && "rounded-full border-2 border-neutral-gray",
            iconClassName
          )}
        >
          {icon}
        </div>
        <span
          className={cn(
            "text-xl",
            textClassName
          )}
        >
          {text}
        </span>
      </div>
    )
  }
)

const IconHeadingWithDisplayName = Object.assign(IconHeading, {
  displayName: "IconHeading",
})

export { IconHeadingWithDisplayName as IconHeading } 