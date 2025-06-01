'use client'

import React from 'react'
import Image from 'next/image'
import { Box, IconButton, Zoom, Modal, Backdrop } from '@mui/material'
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

  const handleZoomOpen = () => setIsZoomed(true)
  const handleZoomClose = () => setIsZoomed(false)

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1',
          borderRadius: 2,
          overflow: 'hidden',
          boxShadow: 3,
          cursor: 'zoom-in',
          '&:hover .zoom-overlay': {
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
            transition: 'opacity 0.2s ease-in-out',
          }}
        >
          <IconButton
            sx={{
              color: 'white',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
              },
            }}
          >
            <ZoomIn />
          </IconButton>
        </Box>
      </Box>

      {/* Zoom Modal */}
      <Modal
        open={isZoomed}
        onClose={handleZoomClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
          sx: { backgroundColor: 'rgba(0, 0, 0, 0.9)' },
        }}
      >
        <Zoom in={isZoomed}>
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: isMobile ? '95vw' : '80vw',
              height: isMobile ? '95vh' : '80vh',
              maxWidth: '1200px',
              maxHeight: '800px',
              outline: 'none',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <Image
              src={src || '/placeholder.jpg'}
              alt={alt}
              fill
              style={{
                objectFit: 'contain',
                objectPosition: 'center',
              }}
            />
            
            {/* Close button */}
            <IconButton
              onClick={handleZoomClose}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                color: 'white',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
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
