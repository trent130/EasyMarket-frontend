// 'use client';

// import React, { useState, useEffect } from 'react';
// import { Container, Typography, Box, Paper, Grid, Alert } from '@mui/material';
// import ResponsiveProductGrid from '@/components/Product/ResponsiveProductGrid';
// import { Product } from '@/types/product';

// // Mock products for testing
// const mockProducts: Product[] = Array.from({ length: 8 }, (_, i) => ({
//   id: i + 1,
//   title: `Product ${i + 1} - Test Item`,
//   description: `This is a test product ${i + 1} for grid layout testing`,
//   price: 29.99 + i * 5,
//   imageUrl: `https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop&q=80`,
//   condition: 'good' as const,
//   availableStock: 5,
//   categoryName: 'Test Category',
//   student: { username: `testuser${i + 1}` },
//   slug: `test-product-${i + 1}`,
//   averageRating: 4.0 + (i % 5) * 0.2,
// }));

// export default function FinalTestPage() {
//   const [browserInfo, setBrowserInfo] = useState<{
//     name: string;
//     version: string;
//     userAgent: string;
//   }>({ name: '', version: '', userAgent: '' });

//   useEffect(() => {
//     if (typeof navigator !== 'undefined') {
//       const userAgent = navigator.userAgent;
//       let browserName = 'Unknown';
//       let version = '';

//       if (userAgent.includes('Firefox')) {
//         browserName = 'Firefox';
//         const match = userAgent.match(/Firefox\/(\d+)/);
//         version = match ? match[1] : '';
//       } else if (userAgent.includes('Chrome')) {
//         browserName = 'Chrome';
//         const match = userAgent.match(/Chrome\/(\d+)/);
//         version = match ? match[1] : '';
//       } else if (userAgent.includes('Safari')) {
//         browserName = 'Safari';
//         const match = userAgent.match(/Version\/(\d+)/);
//         version = match ? match[1] : '';
//       } else if (userAgent.includes('Edge')) {
//         browserName = 'Edge';
//         const match = userAgent.match(/Edg\/(\d+)/);
//         version = match ? match[1] : '';
//       }

//       setBrowserInfo({
//         name: browserName,
//         version,
//         userAgent
//       });
//     }
//   }, []);

//   return (
//     <Container maxWidth="xl" sx={{ py: 4 }}>
//       <Typography variant="h3" component="h1" gutterBottom align="center">
//         Cross-Browser Grid Fix - Final Test
//       </Typography>

//       <Typography variant="h6" align="center" color="text.secondary" paragraph>
//         This page demonstrates the fixed grid layout that works consistently across all browsers
//       </Typography>

//       {/* Browser Detection */}
//       <Alert severity="info" sx={{ mb: 4 }}>
//         <Typography variant="h6" gutterBottom>
//           Current Browser: {browserInfo.name} {browserInfo.version}
//         </Typography>
//         <Typography variant="body2">
//           The grid below should show the same number of columns regardless of browser.
//           Check the debug info above the grid to see the calculated values.
//         </Typography>
//       </Alert>

//       {/* Expected Results */}
//       <Paper sx={{ p: 3, mb: 4, bgcolor: 'success.main', color: 'success.contrastText' }}>
//         <Typography variant="h6" gutterBottom>
//           Expected Results (All Browsers):
//         </Typography>
//         <Grid container spacing={2}>
//           <Grid item xs={12} sm={6} md={3}>
//             <Typography variant="subtitle2">Mobile (< 600px):</Typography>
//             <Typography variant="h6">1 Column</Typography>
//           </Grid>
//           <Grid item xs={12} sm={6} md={3}>
//             <Typography variant="subtitle2">Tablet (600-899px):</Typography>
//             <Typography variant="h6">2 Columns</Typography>
//           </Grid>
//           <Grid item xs={12} sm={6} md={3}>
//             <Typography variant="subtitle2">Desktop (900-1199px):</Typography>
//             <Typography variant="h6">2 Columns</Typography>
//           </Grid>
//           <Grid item xs={12} sm={6} md={3}>
//             <Typography variant="subtitle2">Large (≥ 1200px):</Typography>
//             <Typography variant="h6">3 Columns</Typography>
//           </Grid>
//         </Grid>
//       </Paper>

//       {/* Main Layout Test */}
//       <Box sx={{ border: 2, borderColor: 'primary.main', borderRadius: 2, overflow: 'hidden' }}>
//         <Grid container>
//           {/* Sidebar */}
//           <Grid item xs={12} lg={3}>
//             <Box 
//               sx={{ 
//                 bgcolor: 'action.hover', 
//                 p: 2, 
//                 minHeight: 300,
//                 borderRight: { lg: 1 },
//                 borderColor: 'divider',
//                 display: 'flex',
//                 flexDirection: 'column',
//                 justifyContent: 'center',
//                 alignItems: 'center'
//               }}
//             >
//               <Typography variant="h6" gutterBottom align="center">
//                 Filter Sidebar
//               </Typography>
//               <Typography variant="body2" color="text.secondary" align="center">
//                 This sidebar takes up 25% width on large screens (lg={3})
//               </Typography>
//               <Typography variant="caption" align="center" sx={{ mt: 2 }}>
//                 The main content area gets the remaining 75% width (lg={9})
//               </Typography>
//             </Box>
//           </Grid>

//           {/* Main Content */}
//           <Grid item xs={12} lg={9}>
//             <Box sx={{ p: 2 }}>
//               <Typography variant="h6" gutterBottom>
//                 Product Grid (Main Content Area)
//               </Typography>
              
//               <Typography variant="body2" color="text.secondary" paragraph>
//                 This grid automatically adjusts columns based on the available width within the 75% container.
//                 The debug info above shows the browser, container width, and column count.
//               </Typography>
              
//               <ResponsiveProductGrid products={mockProducts} />
//             </Box>
//           </Grid>
//         </Grid>
//       </Box>

//       {/* Technical Details */}
//       <Paper sx={{ p: 3, mt: 4, bgcolor: 'info.main', color: 'info.contrastText' }}>
//         <Typography variant="h6" gutterBottom>
//           Technical Solution Summary:
//         </Typography>
//         <Box component="ul" sx={{ pl: 3, m: 0 }}>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             <strong>Container Width Detection:</strong> Uses ResizeObserver to measure actual available width
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             <strong>Browser-Specific Adjustments:</strong> Applies small width corrections for Firefox
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             <strong>Fixed Column Ranges:</strong> Forces specific column counts based on width thresholds
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             <strong>CSS Grid:</strong> Uses native CSS Grid instead of Material-UI Grid for consistency
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             <strong>Cross-Browser CSS:</strong> Includes browser-specific CSS fixes and fallbacks
//           </Typography>
//         </Box>
//       </Paper>

//       {/* Testing Instructions */}
//       <Paper sx={{ p: 3, mt: 4, bgcolor: 'warning.main', color: 'warning.contrastText' }}>
//         <Typography variant="h6" gutterBottom>
//           How to Test:
//         </Typography>
//         <Box component="ol" sx={{ pl: 3, m: 0 }}>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             Open this page in both Firefox and Chrome side by side
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             Compare the number of columns in the product grid
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             Resize the browser window to test responsive breakpoints
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             Check the debug info above the grid for technical details
//           </Typography>
//           <Typography component="li" variant="body2" sx={{ mb: 1 }}>
//             Verify that both browsers show identical layouts
//           </Typography>
//         </Box>
//       </Paper>

//       {/* Browser Info (Debug) */}
//       {process.env.NODE_ENV === 'development' && (
//         <Paper sx={{ p: 2, mt: 4, bgcolor: 'grey.100' }}>
//           <Typography variant="caption" component="pre" sx={{ fontSize: '10px', wordBreak: 'break-all' }}>
//             User Agent: {browserInfo.userAgent}
//           </Typography>
//         </Paper>
//       )}
//     </Container>
//   );
// }
