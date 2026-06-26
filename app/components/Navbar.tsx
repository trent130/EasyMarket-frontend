'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { ShoppingCart, LogOut, User, Menu, X, Search } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileMenuOpen(false); }, [pathname]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const navLinks = [
    { href: '/product', label: 'Browse' },
    { href: '/category', label: 'Categories' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-shadow duration-200 ${
        scrolled ? 'shadow-sm' : ''
      } bg-background border-b border-border`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-6">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span
            className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0 transition-transform duration-150 group-hover:scale-105"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            EM
          </span>
          <span
            className="font-bold text-foreground text-base tracking-tight hidden sm:block"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            EasyMarket
          </span>
        </Link>

        {/* Nav links — desktop */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  active
                    ? 'text-primary bg-primary/8'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Search hint — desktop */}
        <button className="hidden lg:flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground bg-muted/50 hover:bg-muted rounded-lg border border-border transition-colors w-48">
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Search listings…</span>
        </button>

        {/* Right actions — desktop */}
        <div className="hidden md:flex items-center gap-1">
          {isAuthenticated ? (
            <>
              <Link
                href="/cart"
                className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                title="Cart"
              >
                <ShoppingCart className="h-5 w-5" />
              </Link>
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              >
                <User className="h-4 w-4 shrink-0" />
                <span className="max-w-[96px] truncate">{user?.first_name || user?.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/signin"
                className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/auth/signup"
                className="px-4 py-1.5 text-sm font-semibold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Get started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile right */}
        <div className="md:hidden flex items-center gap-1">
          {isAuthenticated && (
            <Link href="/cart" className="p-2 rounded-md text-muted-foreground hover:text-foreground">
              <ShoppingCart className="h-5 w-5" />
            </Link>
          )}
          <button
            onClick={() => setMobileMenuOpen(v => !v)}
            className="p-2 rounded-md text-muted-foreground hover:text-foreground"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-border space-y-1">
              {isAuthenticated ? (
                <>
                  <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted/60 rounded-lg">
                    <User className="h-4 w-4" /> Dashboard
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/signin" className="block px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted/60 rounded-lg">Sign in</Link>
                  <Link href="/auth/signup" className="block px-3 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-lg text-center">Get started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
