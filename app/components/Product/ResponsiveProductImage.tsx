'use client'

import React from 'react'
import Image from 'next/image'
import { Box, IconButton, Zoom, Modal, Backdrop, useMediaQuery } from '@mui/material'
import { Close, ZoomIn } from '@mui/icons-material'
import { useResponsive } from '@/hooks/use-responsive'

interface ResponsiveProductImageProps {
  src: string
  alt: string
  priority?: boolean
  className?: string
}

export function ResponsiveProductImage({ 
  src, 
  alt, 
  priority = false,
  className 
}: ResponsiveProductImageProps) {
  const [isZoomed, setIsZoomed] = React.useState(false)
  const { isMobile } = useResponsive()
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  const handleZoomOpen = () => setIsZoomed(true)
  const handleZoomClose = () => setIsZoomed(false)

  return (
    <>
      <Box
        component="button"
        type="button"
        aria-label={`View larger image: ${alt}`}
        aria-haspopup="dialog"
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1',
          borderRadius: 2,
          overflow: 'hidden',
          boxShadow: 3,
          cursor: 'zoom-in',
          border: 0,
          padding: 0,
          background: 'transparent',
          textAlign: 'inherit',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 3,
          },
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover .zoom-overlay': {
              opacity: 1,
            },
          },
          '&:active .zoom-overlay': {
            opacity: 1,
          },
        }}
        className={className}
        onClick={handleZoomOpen}
      >
        <Image
          src={src || '/placeholder.jpg'}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          style={{
            objectFit: 'cover',
            objectPosition: 'center',
          }}
        />
        
        {/* Zoom overlay */}
        <Box
          className="zoom-overlay"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0,
            transition: 'opacity var(--motion-standard) var(--ease-standard)',
          }}
        >
              <Box
                component="span"
                aria-hidden="true"
            sx={{
              color: 'white',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              '@media (hover: hover) and (pointer: fine)': {
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                },
              },
            }}
          >
            <ZoomIn />
          </Box>
        </Box>
      </Box>

      {/* Zoom Modal */}
      <Modal
        open={isZoomed}
        onClose={handleZoomClose}
        closeAfterTransition
        aria-labelledby="product-image-dialog-title"
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: prefersReducedMotion ? 0 : 200,
          sx: { backgroundColor: 'rgba(0, 0, 0, 0.9)' },
        }}
      >
        <Zoom in={isZoomed} timeout={prefersReducedMotion ? 0 : 200}>
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: isMobile ? '95vw' : '80vw',
              height: isMobile ? '95dvh' : '80vh',
              maxWidth: '1200px',
              maxHeight: '800px',
              outline: 'none',
              borderRadius: 2,
              overflow: 'hidden',
            }}
            >
            <span id="product-image-dialog-title" className="sr-only">
              {alt}
            </span>
            <Image
              src={src || '/placeholder.jpg'}
              alt={alt}
              fill
              sizes={isMobile ? '95vw' : '80vw'}
              style={{
                objectFit: 'contain',
                objectPosition: 'center',
              }}
            />
            
            {/* Close button */}
            <IconButton
              onClick={handleZoomClose}
              aria-label="Close image preview"
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                color: 'white',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                '@media (hover: hover) and (pointer: fine)': {
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  },
                },
              }}
            >
              <Close />
            </IconButton>
          </Box>
        </Zoom>
      </Modal>
    </>
  )
}
