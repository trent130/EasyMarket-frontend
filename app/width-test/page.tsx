'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Container, Typography, Box, Paper, Grid, Button, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

export default function WidthTestPage() {
  const [measurements, setMeasurements] = useState<any>({});
  const [browserInfo, setBrowserInfo] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Detect browser
    if (typeof navigator !== 'undefined') {
      const userAgent = navigator.userAgent;
      let browser = 'Unknown';
      if (userAgent.includes('Firefox')) browser = 'Firefox';
      else if (userAgent.includes('Chrome')) browser = 'Chrome';
      else if (userAgent.includes('Safari')) browser = 'Safari';
      else if (userAgent.includes('Edge')) browser = 'Edge';
      setBrowserInfo(browser);
    }
  }, []);

  const measureElements = () => {
    const measurements: any = {
      timestamp: new Date().toLocaleTimeString(),
      browser: browserInfo,
    };

    // Window measurements
    measurements.windowInnerWidth = window.innerWidth;
    measurements.windowOuterWidth = window.outerWidth;
    measurements.screenWidth = screen.width;
    measurements.documentClientWidth = document.documentElement.clientWidth;
    measurements.documentScrollWidth = document.documentElement.scrollWidth;
    measurements.documentOffsetWidth = document.documentElement.offsetWidth;
    measurements.bodyClientWidth = document.body.clientWidth;
    measurements.bodyScrollWidth = document.body.scrollWidth;
    measurements.bodyOffsetWidth = document.body.offsetWidth;

    // Scrollbar width calculation
    measurements.scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    // Container measurements
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(containerRef.current);
      
      measurements.containerBoundingWidth = rect.width;
      measurements.containerClientWidth = containerRef.current.clientWidth;
      measurements.containerOffsetWidth = containerRef.current.offsetWidth;
      measurements.containerScrollWidth = containerRef.current.scrollWidth;
      measurements.containerPaddingLeft = parseFloat(computedStyle.paddingLeft);
      measurements.containerPaddingRight = parseFloat(computedStyle.paddingRight);
      measurements.containerMarginLeft = parseFloat(computedStyle.marginLeft);
      measurements.containerMarginRight = parseFloat(computedStyle.marginRight);
      measurements.containerBorderLeft = parseFloat(computedStyle.borderLeftWidth);
      measurements.containerBorderRight = parseFloat(computedStyle.borderRightWidth);
    }

    // Sidebar measurements
    if (sidebarRef.current) {
      const rect = sidebarRef.current.getBoundingClientRect();
      measurements.sidebarBoundingWidth = rect.width;
      measurements.sidebarClientWidth = sidebarRef.current.clientWidth;
      measurements.sidebarOffsetWidth = sidebarRef.current.offsetWidth;
    }

    // Main content measurements
    if (mainContentRef.current) {
      const rect = mainContentRef.current.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(mainContentRef.current);
      
      measurements.mainContentBoundingWidth = rect.width;
      measurements.mainContentClientWidth = mainContentRef.current.clientWidth;
      measurements.mainContentOffsetWidth = mainContentRef.current.offsetWidth;
      measurements.mainContentScrollWidth = mainContentRef.current.scrollWidth;
      measurements.mainContentPaddingLeft = parseFloat(computedStyle.paddingLeft);
      measurements.mainContentPaddingRight = parseFloat(computedStyle.paddingRight);
      measurements.mainContentMarginLeft = parseFloat(computedStyle.marginLeft);
      measurements.mainContentMarginRight = parseFloat(computedStyle.marginRight);
      
      // Available width for grid (excluding padding)
      measurements.availableGridWidth = rect.width - parseFloat(computedStyle.paddingLeft) - parseFloat(computedStyle.paddingRight);
    }

    // CSS Grid calculations
    const minCardWidth = 280;
    const spacing = 24;
    const availableWidth = measurements.availableGridWidth - spacing;
    const maxColumns = Math.floor(availableWidth / (minCardWidth + spacing));
    measurements.calculatedColumns = Math.max(1, Math.min(maxColumns, 4));

    // Browser-specific adjustments
    if (browserInfo === 'Firefox') {
      const adjustedWidth = measurements.availableGridWidth + 10;
      const adjustedAvailableWidth = adjustedWidth - spacing;
      const adjustedMaxColumns = Math.floor(adjustedAvailableWidth / (minCardWidth + spacing));
      measurements.firefoxAdjustedWidth = adjustedWidth;
      measurements.firefoxAdjustedColumns = Math.max(1, Math.min(adjustedMaxColumns, 4));
    }

    setMeasurements(measurements);
    console.log('Detailed measurements:', measurements);
  };

  useEffect(() => {
    // Initial measurement
    setTimeout(measureElements, 100);
    
    // Measure on resize
    window.addEventListener('resize', measureElements);
    return () => window.removeEventListener('resize', measureElements);
  }, [browserInfo]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }} ref={containerRef}>
      <Typography variant="h3" component="h1" gutterBottom align="center">
        Width Measurement Investigation
      </Typography>

      <Typography variant="h6" align="center" color="text.secondary" paragraph>
        Investigating why Firefox shows {584}px and Chromium shows {544}px
      </Typography>

      {/* Browser Info */}
      <Paper sx={{ p: 2, mb: 4, bgcolor: 'info.main', color: 'info.contrastText' }}>
        <Typography variant="h6">
          Current Browser: {browserInfo}
        </Typography>
        <Button onClick={measureElements} variant="contained" sx={{ mt: 1 }}>
          Measure All Elements
        </Button>
      </Paper>

      {/* Layout Test */}
      <Box sx={{ border: 2, borderColor: 'primary.main', borderRadius: 2, overflow: 'hidden', mb: 4 }}>
        <Grid container>
          {/* Sidebar */}
          <Grid item xs={12} lg={3}>
            <Box 
              ref={sidebarRef}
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
                Width: {measurements.sidebarBoundingWidth?.toFixed(2)}px
              </Typography>
            </Box>
          </Grid>

          {/* Main Content */}
          <Grid item xs={12} lg={9}>
            <Box 
              ref={mainContentRef}
              sx={{ p: 2, bgcolor: 'background.paper' }}
            >
              <Typography variant="h6" gutterBottom>
                Main Content (lg=9)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Width: {measurements.mainContentBoundingWidth?.toFixed(2)}px
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Available for Grid: {measurements.availableGridWidth?.toFixed(2)}px
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Calculated Columns: {measurements.calculatedColumns}
              </Typography>
              {browserInfo === 'Firefox' && (
                <Typography variant="body2" color="warning.main">
                  Firefox Adjusted Columns: {measurements.firefoxAdjustedColumns}
                </Typography>
              )}
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Detailed Measurements Table */}
      {Object.keys(measurements).length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Detailed Measurements
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><strong>Property</strong></TableCell>
                <TableCell><strong>Value</strong></TableCell>
                <TableCell><strong>Description</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(measurements).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{key}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>
                    {typeof value === 'number' ? value.toFixed(2) : value}
                  </TableCell>
                  <TableCell>
                    {key === 'availableGridWidth' && '← This is the key measurement for grid calculations'}
                    {key === 'scrollbarWidth' && '← Difference between browsers'}
                    {key === 'mainContentBoundingWidth' && '← Total width of main content area'}
                    {key === 'calculatedColumns' && '← Number of columns based on available width'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {/* Analysis */}
      <Paper sx={{ p: 3, mt: 4, bgcolor: 'warning.main', color: 'warning.contrastText' }}>
        <Typography variant="h6" gutterBottom>
          Why Different Browsers Show Different Widths:
        </Typography>
        <Box component="ol" sx={{ pl: 3, m: 0 }}>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Scrollbar Handling:</strong> Firefox and Chrome handle scrollbar width differently
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Box Model Calculations:</strong> Subtle differences in padding/margin calculations
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Material-UI Grid:</strong> Different interpretation of lg=9 breakpoint
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Zoom Level:</strong> Browser zoom can affect measurements
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>DevTools:</strong> Open developer tools can affect available width
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}
