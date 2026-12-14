'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'compact' | 'mobile';
}

export default function SearchBar({
  className,
  placeholder = "Search for products...",
  size = 'md',
  variant = 'default'
}: SearchBarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const sizeClasses = {
    sm: 'h-11',
    md: 'h-11',
    lg: 'h-12'
  };

  const containerClasses = cn(
    "relative w-full",
    variant === 'compact' && "max-w-xs",
    variant === 'default' && "max-w-md",
    variant === 'mobile' && "max-w-full",
    className
  );

  const inputClasses = cn(
    "w-full pr-10 bg-background border-border focus:border-primary focus:ring-primary transition-colors duration-standard",
    sizeClasses[size],
    variant === 'mobile' && "text-base", // Prevent zoom on iOS
    variant !== 'mobile' && "text-sm"
  );

  const buttonClasses = cn(
    "absolute right-0 top-0 h-full px-3 hover:bg-transparent transition-colors duration-fast ease-standard active:opacity-70",
    variant === 'compact' && "px-2"
  );

  return (
    <form onSubmit={handleSearch} className={containerClasses}>
      <div className="relative">
        <Input
          type="text"
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={inputClasses}
        />
        <Button
          type="submit"
          size="sm"
          variant="ghost"
          className={buttonClasses}
          aria-label="Search"
        >
          <Search className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors duration-fast ease-standard" />
        </Button>
      </div>
    </form>
  );
}
