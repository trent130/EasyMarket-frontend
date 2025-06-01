'use client';

import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Paper, Grid, Button } from '@mui/material';
import ResponsiveProductGrid from '@/components/Product/ResponsiveProductGrid';
import { Product } from '@/types/product';

// Mock products for testing
const mockProducts: Product[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  title: `Test Product ${i + 1}`,
  description: `Description for product ${i + 1}`,
  price: 29.99 + i * 10,
  imageUrl: `https://images.unsplash.com/photo-${1544716278 + i}?w=400&h=400&fit=crop`,
  condition: 'good' as const,
  availableStock: 5,
  categoryName: 'Test Category',
  student: { username: `user${i + 1}` },
  slug: `test-product-${i + 1}`,
  averageRating: 4.0 + (i % 5) * 0.2,
}));

export default function BrowserTestPage() {
  const [browserInfo, setBrowserInfo] = useState<string>('');
  const [viewportWidth, setViewportWidth] = useState(0);
  const [measurements, setMeasurements] = useState<any>({});

  useEffect(() => {
    // Detect browser
    const userAgent = navigator.userAgent;
    let browser = 'Unknown';
    if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';
    
    setBrowserInfo(browser);

    // Track viewport width
    const updateViewport = () => {
      setViewportWidth(window.innerWidth);
    };
    
    updateViewport();
    window.addEventListener('resize', updateViewport);
    
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const measureElements = () => {
    const sidebar = document.querySelector('[data-testid="sidebar"]') as HTMLElement;
    const mainContent = document.querySelector('[data-testid="main-content"]') as HTMLElement;
    const gridContainer = document.querySelector('[data-testid="grid-container"]') as HTMLElement;

    const measurements = {
      viewport: window.innerWidth,
      sidebar: sidebar?.getBoundingClientRect().width || 0,
      mainContent: mainContent?.getBoundingClientRect().width || 0,
      gridContainer: gridContainer?.getBoundingClientRect().width || 0,
      scrollbarWidth: window.innerWidth - document.documentElement.clientWidth,
    };

    setMeasurements(measurements);
    console.log('Element measurements:', measurements);
  };

  useEffect(() => {
    // Measure after component mounts
    setTimeout(measureElements, 100);
  }, []);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom align="center">
        Cross-Browser Grid Test
      </Typography>

      {/* Browser Info */}
      <Paper sx={{ p: 3, mb: 4, bgcolor: 'info.main', color: 'info.contrastText' }}>
        <Typography variant="h5" gutterBottom>
          Browser Information
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Typography variant="subtitle2">Browser:</Typography>
            <Typography variant="h6">{browserInfo}</Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="subtitle2">Viewport Width:</Typography>
            <Typography variant="h6">{viewportWidth}px</Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="subtitle2">User Agent:</Typography>
            <Typography variant="caption" sx={{ wordBreak: 'break-all' }}>
              {typeof navigator !== 'undefined' ? navigator.userAgent.substring(0, 50) + '...' : 'N/A'}
            </Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Button onClick={measureElements} variant="contained" size="small">
              Measure Elements
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Measurements */}
      {Object.keys(measurements).length > 0 && (
        <Paper sx={{ p: 3, mb: 4, bgcolor: 'warning.main', color: 'warning.contrastText' }}>
          <Typography variant="h6" gutterBottom>
            Element Measurements
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(measurements).map(([key, value]) => (
              <Grid item xs={6} sm={4} md={2} key={key}>
                <Typography variant="subtitle2" sx={{ textTransform: 'capitalize' }}>
                  {key.replace(/([A-Z])/g, ' $1')}:
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {value}px
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      {/* Simulated Layout */}
      <Box sx={{ border: 2, borderColor: 'primary.main', borderRadius: 2, overflow: 'hidden' }}>
        <Grid container>
          {/* Sidebar */}
          <Grid item xs={12} lg={3}>
            <Box 
              data-testid="sidebar"
              sx={{ 
                bgcolor: 'action.hover', 
                p: 2, 
                minHeight: 200,
                borderRight: { lg: 1 },
                borderColor: 'divider'
              }}
            >
              <Typography variant="h6" gutterBottom>
                Sidebar (lg=3)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This sidebar should be 25% of viewport width on large screens
              </Typography>
            </Box>
          </Grid>

          {/* Main Content */}
          <Grid item xs={12} lg={9}>
            <Box 
              data-testid="main-content"
              sx={{ p: 2 }}
            >
              <Typography variant="h6" gutterBottom>
                Main Content (lg=9)
              </Typography>
              
              <Box data-testid="grid-container" sx={{ mt: 2 }}>
                <ResponsiveProductGrid products={mockProducts} />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Instructions */}
      <Paper sx={{ p: 3, mt: 4, bgcolor: 'success.main', color: 'success.contrastText' }}>
        <Typography variant="h6" gutterBottom>
          Testing Instructions
        </Typography>
        <Box component="ol" sx={{ pl: 3, m: 0 }}>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Open this page in both Firefox and Chrome
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Compare the number of columns in the product grid
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Click "Measure Elements" to see exact measurements
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Resize the window to test responsive behavior
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Check the debug info above the grid (development mode only)
          </Typography>
        </Box>
        
        <Typography variant="body2" sx={{ mt: 2, fontWeight: 'bold' }}>
          Expected Result: Both browsers should show the same number of columns for the same container width.
        </Typography>
      </Paper>
    </Container>
  );
}
