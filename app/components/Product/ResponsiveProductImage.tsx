'use client'

import React from 'react'
import Image from 'next/image'
import { ZoomIn } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface ResponsiveProductImageProps {
  src: string
  alt: string
  priority?: boolean
  className?: string
}

const FALLBACK_SRC = '/placeholder.jpg'

export function ResponsiveProductImage({
  src,
  alt,
  priority = false,
  className,
}: ResponsiveProductImageProps) {
  const [isZoomed, setIsZoomed] = React.useState(false)
  const imageSrc = src || FALLBACK_SRC
  const imageAlt = alt || 'Product image'

  return (
    <Dialog open={isZoomed} onOpenChange={setIsZoomed}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`View larger image: ${imageAlt}`}
          className={cn(
            'group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-border bg-muted text-left shadow-sm',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            className
          )}
        >
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center"
          />

          {/* Zoom affordance: hover/focus on pointer devices. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-standard ease-standard group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100"
          >
            <span className="rounded-full bg-white/20 p-3 text-white">
              <ZoomIn className="h-6 w-6" />
            </span>
          </span>

          {/* Touch devices have no hover, so keep a small persistent hint. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-background/90 p-2 text-foreground shadow-sm [@media(hover:hover)]:hidden"
          >
            <ZoomIn className="h-4 w-4" />
          </span>
        </button>
      </DialogTrigger>

      <DialogContent
        className={cn(
          'h-[100dvh] max-h-none w-full max-w-none gap-0 overflow-hidden rounded-none border-0 bg-background p-0 shadow-none',
          'sm:h-[min(88dvh,800px)] sm:w-[min(92vw,1200px)] sm:rounded-3xl sm:border',
          // The shared close button needs contrast over arbitrary photos and
          // must clear the notch/status bar on full-screen mobile.
          '[&>button]:top-[max(1rem,env(safe-area-inset-top))] [&>button]:right-[max(1rem,env(safe-area-inset-right))]',
          '[&>button]:bg-background/80 [&>button]:opacity-100 [&>button]:backdrop-blur-sm'
        )}
      >
        <DialogTitle className="sr-only">{imageAlt}</DialogTitle>
        <DialogDescription className="sr-only">
          Enlarged product image. Press Escape or use the close button to return to the listing.
        </DialogDescription>

        <div className="absolute inset-0 px-4 pb-4 pt-16 sm:px-8 sm:pb-8 sm:pt-16">
          {/* In-flow wrapper: `fill` resolves against the padding box of an
              absolutely positioned parent, so the image itself must be inset
              by a real layout box. Top padding clears the 44px close button. */}
          <div className="relative h-full w-full">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 92vw, 1200px"
              className="object-contain object-center"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
