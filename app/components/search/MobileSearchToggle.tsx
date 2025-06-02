'use client';

import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SearchBar from './SearchBar';
import { ClientSafeIcon } from '../ClientSafeIcon';

interface MobileSearchToggleProps {
  className?: string;
}

export default function MobileSearchToggle({ className }: MobileSearchToggleProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
  };

  return (
    <>
      {/* Search Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className={`md:hidden text-foreground hover:bg-accent hover:text-accent-foreground transition-colors ${className}`}
        onClick={toggleSearch}
        aria-label={isSearchOpen ? "Close search" : "Open search"}
      >
        <ClientSafeIcon 
          icon={isSearchOpen ? X : Search} 
          className="h-5 w-5" 
        />
      </Button>

      {/* Mobile Search Overlay */}
      {isSearchOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[70] md:hidden"
            onClick={() => setIsSearchOpen(false)}
          />

          {/* Search Container */}
          <div className="absolute top-full left-0 right-0 md:hidden bg-background/98 backdrop-blur-md shadow-xl border-b border-border z-[75] search-overlay">
            <div className="mobile-search-container">
              <SearchBar
                variant="mobile"
                placeholder="Search products..."
                size="lg"
                className="w-full search-input"
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}
