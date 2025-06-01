'use client';

import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Grid2,
  Chip,
  Alert,
  Paper,
  Divider,
} from '@mui/material';
import { 
  ShoppingCart, 
  Heart, 
  Star, 
  TrendingUp,
  Users,
  Package,
  DollarSign
} from 'lucide-react';
import ThemeToggle from '@/components/theme/ThemeToggle';

export default function ThemeDemoPage() {
  return (
    <Box sx={{ p: 4, minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1" sx={{ fontWeight: 600 }}>
          EasyMarket Dark Theme Demo
        </Typography>
        <ThemeToggle />
      </Box>

      <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
        Experience the new dark, succinct theme designed for modern marketplace interactions.
      </Typography>

      {/* Stats Cards */}
      <Grid2 container spacing={3} sx={{ mb: 4 }}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Package className="h-8 w-8 text-primary mr-2" />
                <Typography variant="h6">Products</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                1,234
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active listings
              </Typography>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Users className="h-8 w-8 text-success mr-2" />
                <Typography variant="h6">Users</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'success.main' }}>
                5,678
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Registered students
              </Typography>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <DollarSign className="h-8 w-8 text-warning mr-2" />
                <Typography variant="h6">Revenue</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'warning.main' }}>
                $12.3K
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This month
              </Typography>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUp className="h-8 w-8 text-info mr-2" />
                <Typography variant="h6">Growth</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'info.main' }}>
                +23%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                vs last month
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      {/* Sample Product Cards */}
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        Featured Products
      </Typography>

      <Grid2 container spacing={3} sx={{ mb: 4 }}>
        {[1, 2, 3].map((item) => (
          <Grid2 key={item} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <Box
                sx={{
                  height: 200,
                  background: 'linear-gradient(45deg, hsl(217.2, 91.2%, 59.8%), hsl(142.1, 76.2%, 36.3%))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
                  Product Image {item}
                </Typography>
              </Box>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Sample Textbook {item}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Advanced Mathematics for Computer Science students. Excellent condition.
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Star className="h-4 w-4 text-warning mr-1" />
                  <Typography variant="body2" sx={{ mr: 1 }}>4.8</Typography>
                  <Typography variant="body2" color="text.secondary">(24 reviews)</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600 }}>
                    $89.99
                  </Typography>
                  <Chip label="Like New" size="small" color="success" />
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingCart className="h-4 w-4" />}
                    fullWidth
                  >
                    Add to Cart
                  </Button>
                  <Button
                    variant="outlined"
                    sx={{ minWidth: 'auto', px: 2 }}
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid2>
        ))}
      </Grid2>

      {/* Form Example */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          Contact Form
        </Typography>
        <Grid2 container spacing={3}>
          <Grid2 size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Full Name"
              variant="outlined"
              placeholder="Enter your full name"
            />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              variant="outlined"
              placeholder="Enter your email"
            />
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Message"
              multiline
              rows={4}
              variant="outlined"
              placeholder="Enter your message"
            />
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <Button variant="contained" size="large">
              Send Message
            </Button>
          </Grid2>
        </Grid2>
      </Paper>

      {/* Alerts */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          Notifications
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Alert severity="success">
            Your order has been successfully placed!
          </Alert>
          <Alert severity="info">
            New products matching your interests are available.
          </Alert>
          <Alert severity="warning">
            Your wishlist item price has dropped by 15%.
          </Alert>
          <Alert severity="error">
            Payment failed. Please update your payment method.
          </Alert>
        </Box>
      </Box>

      <Divider sx={{ my: 4 }} />

      <Typography variant="body2" color="text.secondary" align="center">
        EasyMarket - Modern Dark Theme Implementation
      </Typography>
    </Box>
  );
}
