"use client";

import React from 'react';
import { Container } from '@mui/material';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Container maxWidth={false} style={{ marginTop: '2rem', marginBottom: '5rem', position: 'relative', padding: 0 }}>
      {children} {/* This will render the specific page content */}
    </Container>
  );
}