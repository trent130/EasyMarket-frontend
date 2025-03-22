'use client';

import React, { useState } from 'react';
import { InputBase, IconButton, Paper, useMediaQuery, useTheme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useRouter } from 'next/navigation';

export default function SearchBar() {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();
  const theme = useTheme();
  const isMediumScreen = useMediaQuery(theme.breakpoints.down('md')); // Check if the screen size is medium or smaller

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <Paper
      component="form"
      sx={{
        p: '2px 4px',
        display: 'flex',
        alignItems: 'center',
        width: isMediumScreen ? '40px' : 220, // change width for smaller screens
        justifyContent: 'space-between',
      }}
      onSubmit={handleSearch}
    >
      {!isMediumScreen ? ( // Show input on larger screens
        <InputBase
          sx={{ ml: 1, flex: 1 }}
          placeholder="Search for products..."
          inputProps={{ 'aria-label': 'search products' }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      ) : (
        <IconButton
          type="submit"
          sx={{ p: '10px' }}
          aria-label="search"
        >
          <SearchIcon />
        </IconButton>
      )}
      {!isMediumScreen && (
        <IconButton type="submit" sx={{ p: '10px' }} aria-label="search">
          <SearchIcon />
        </IconButton>
      )}
    </Paper>
  );
}
