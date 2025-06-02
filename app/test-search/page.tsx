'use client';

import React from 'react';
import SearchBar from '@/components/search/SearchBar';
import MobileSearchToggle from '@/components/search/MobileSearchToggle';

export default function TestSearchPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-foreground">Search Component Test</h1>
        
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Default Search Bar</h2>
            <SearchBar variant="default" size="md" />
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Compact Search Bar</h2>
            <SearchBar variant="compact" size="sm" />
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Mobile Search Bar</h2>
            <SearchBar variant="mobile" size="lg" />
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Mobile Search Toggle</h2>
            <div className="relative">
              <MobileSearchToggle />
            </div>
          </div>
        </div>

        <div className="mt-8 p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Responsive Breakpoints:</h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Mobile (&lt; 768px): Mobile search toggle + dropdown menu search</li>
            <li>• Tablet (768px - 1024px): Compact search bar in navbar</li>
            <li>• Desktop (&gt; 1024px): Full search bar in navbar</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
