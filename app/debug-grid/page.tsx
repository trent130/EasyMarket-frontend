'use client';

import React from 'react';
import { Grid, Container, Typography, Box, Paper, Chip } from '@mui/material';
import { useContainerWidth } from '@/hooks/use-container-width';
import { useResponsive } from '@/hooks/use-responsive';

export default function DebugGridPage() {
  const { containerRef, width, getOptimalColumns, getGridBreakpoints } = useContainerWidth(280, 4);
  const responsive = useResponsive();

  const breakpoints = getGridBreakpoints();
  const optimalColumns = getOptimalColumns();

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom align="center">
        Grid Debug Information
      </Typography>

      {/* Debug Info Panel */}
      <Paper sx={{ p: 3, mb: 4, bgcolor: 'background.paper' }}>
        <Typography variant="h5" gutterBottom>
          Current State
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Container Width
              </Typography>
              <Typography variant="h6">
                {width}px
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Optimal Columns
              </Typography>
              <Typography variant="h6">
                {optimalColumns}
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Current Breakpoint
              </Typography>
              <Typography variant="h6">
                {responsive.currentBreakpoint}
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Browser
              </Typography>
              <Typography variant="h6">
                {typeof navigator !== 'undefined' ? (
                  navigator.userAgent.includes('Firefox') ? 'Firefox' :
                  navigator.userAgent.includes('Chrome') ? 'Chrome' :
                  navigator.userAgent.includes('Safari') ? 'Safari' :
                  'Other'
                ) : 'Unknown'}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Responsive State
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip 
              label={`Mobile: ${responsive.isMobile}`} 
              color={responsive.isMobile ? 'primary' : 'default'}
              size="small"
            />
            <Chip 
              label={`Tablet: ${responsive.isTablet}`} 
              color={responsive.isTablet ? 'primary' : 'default'}
              size="small"
            />
            <Chip 
              label={`Desktop: ${responsive.isDesktop}`} 
              color={responsive.isDesktop ? 'primary' : 'default'}
              size="small"
            />
          </Box>
        </Box>

        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Grid Breakpoints
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip label={`xs: ${breakpoints.xs}`} size="small" />
            <Chip label={`sm: ${breakpoints.sm}`} size="small" />
            <Chip label={`md: ${breakpoints.md}`} size="small" />
            <Chip label={`lg: ${breakpoints.lg}`} size="small" />
            <Chip label={`xl: ${breakpoints.xl}`} size="small" />
          </Box>
        </Box>
      </Paper>

      {/* Simulated Product Layout */}
      <Typography variant="h5" gutterBottom>
        Simulated Product Layout
      </Typography>
      
      <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2 }}>
        <Grid container spacing={3}>
          {/* Sidebar */}
          <Grid item xs={12} lg={3}>
            <Paper sx={{ p: 2, bgcolor: 'action.hover', minHeight: 200 }}>
              <Typography variant="h6" gutterBottom>
                Filter Sidebar
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This sidebar takes up lg={3} (25% width)
              </Typography>
            </Paper>
          </Grid>
          
          {/* Main Content */}
          <Grid item xs={12} lg={9}>
            <Paper sx={{ p: 2, bgcolor: 'action.hover' }}>
              <Typography variant="h6" gutterBottom>
                Main Content Area (lg={9} - 75% width)
              </Typography>
              
              <div ref={containerRef}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Container width: {width}px | Optimal columns: {optimalColumns}
                </Typography>
                
                <Grid container spacing={3} sx={{ alignItems: 'stretch' }}>
                  {Array.from({ length: 8 }, (_, i) => {
                    return (
                      <Grid
                        item
                        key={i}
                        xs={breakpoints.xs}
                        sm={breakpoints.sm}
                        md={breakpoints.md}
                        lg={breakpoints.lg}
                        xl={breakpoints.xl}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column'
                        }}
                      >
                        <Paper 
                          sx={{ 
                            p: 2, 
                            bgcolor: 'primary.main', 
                            color: 'primary.contrastText',
                            minHeight: 200,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column'
                          }}
                        >
                          <Typography variant="h6">
                            Card {i + 1}
                          </Typography>
                          <Typography variant="caption">
                            Grid: {breakpoints.lg}/12
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </div>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Explanation */}
      <Paper sx={{ p: 3, mt: 4, bgcolor: 'info.main', color: 'info.contrastText' }}>
        <Typography variant="h6" gutterBottom>
          Why Different Browsers Show Different Columns
        </Typography>
        <Typography variant="body2" paragraph>
          The issue occurs because:
        </Typography>
        <Box component="ul" sx={{ pl: 3, m: 0 }}>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Container Width Calculation:</strong> Different browsers calculate available width slightly differently
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Sidebar Behavior:</strong> The sidebar (lg={3}) affects the main content area (lg={9})
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Breakpoint Timing:</strong> Material-UI breakpoints trigger at different points based on total viewport width
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Scrollbar Width:</strong> Different browsers handle scrollbar width differently
          </Typography>
        </Box>
        
        <Typography variant="body2" sx={{ mt: 2 }}>
          <strong>Solution:</strong> The new dynamic grid system measures the actual container width and calculates optimal columns accordingly.
        </Typography>
      </Paper>
    </Container>
  );
}
