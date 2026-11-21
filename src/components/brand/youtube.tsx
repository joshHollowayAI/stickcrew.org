import type { SVGProps } from "react"

import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const { youtube } = siteConfig

/** The YouTube play button logo, in YouTube red. */
export function YouTubeLogo({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 28 20"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        fill="#FF0000"
        d="M27.4 3.1A3.5 3.5 0 0 0 24.9.6C22.7 0 14 0 14 0S5.3 0 3.1.6A3.5 3.5 0 0 0 .6 3.1C0 5.3 0 10 0 10s0 4.7.6 6.9a3.5 3.5 0 0 0 2.5 2.5C5.3 20 14 20 14 20s8.7 0 10.9-.6a3.5 3.5 0 0 0 2.5-2.5C28 14.7 28 10 28 10s0-4.7-.6-6.9Z"
      />
      <path fill="#FFFFFF" d="M11.2 14.3 18.5 10l-7.3-4.3Z" />
    </svg>
  )
}

const linkProps = {
  href: youtube.url,
  target: "_blank",
  rel: "noopener noreferrer",
} as const

/** Small icon button for the header. */
export function YouTubeIconLink({ className }: { className?: string }) {
  return (
    <Button variant="ghost" size="icon" className={className} asChild>
      <a
        {...linkProps}
        aria-label="Stick Crew Entertainment on YouTube (opens in a new tab)"
        title="Watch us on YouTube"
      >
        <YouTubeLogo className="size-5" />
      </a>
    </Button>
  )
}

/** The big "check out our channel" sticker that sits beside the seal. */
export function YouTubeSticker({ className }: { className?: string }) {
  return (
    <a
      {...linkProps}
      className={cn("yt-sticker", className)}
      aria-label={`Check out our YouTube channel, ${youtube.handle} (opens in a new tab)`}
    >
      <YouTubeLogo className="yt-sticker-logo" />
      <span className="flex min-w-0 flex-col">
        <span className="yt-sticker-title">Check out our YouTube channel!</span>
        <span className="yt-sticker-handle">{youtube.handle}</span>
      </span>
    </a>
  )
}
