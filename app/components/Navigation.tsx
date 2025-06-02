"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import SearchBar from "./search/SearchBar"
import MobileSearchToggle from "./search/MobileSearchToggle"
import { ShoppingCart, Heart, User, LayoutDashboard, Menu, X, Home, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import NotificationPopup from "./NotificationPopup"
import { useAuth } from "@/contexts/AuthContext"
import ThemeToggle from "./theme/ThemeToggle"
import { HydrationSafeDiv } from "./HydrationSafeDiv"
import { ClientSafeIcon } from "./ClientSafeIcon"


const Navigation = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()

  // Ensure we're mounted before rendering auth-dependent UI
  useEffect(() => {
    setMounted(true)
  }, [])

  // Listen for auth changes from other components
  useEffect(() => {
    const handleAuthChange = () => {
      console.log("Navigation: Auth state changed event received")
      // Force a re-render when auth state changes
      setMounted(false)
      setTimeout(() => setMounted(true), 0)
    }

    window.addEventListener("authChange", handleAuthChange)
    return () => window.removeEventListener("authChange", handleAuthChange)
  }, [])

  // Force re-render when auth state changes directly
  useEffect(() => {
    console.log("Navigation: Auth state changed directly", { isAuthenticated })
  }, [isAuthenticated])

  const toggleMenu = () => {
    setMenuOpen(!menuOpen)
  }

  const handleLogout = async () => {
    try {
      await logout()
      // Close menu after logout
      setMenuOpen(false)
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  // Active link style helper
  const isActive = (path: string) => {
    return pathname === path
  }

  // Don't render auth-dependent parts until mounted
  if (!mounted) {
    return (
      <nav className="fixed top-0 left-0 w-full text-foreground bg-background shadow-lg border-b border-border h-20 z-[60] px-4">
        <HydrationSafeDiv className="container mx-auto flex justify-between items-center h-full">
          <Link href="/" className="text-lg font-bold hover:text-muted-foreground">
            EasyMarket
          </Link>
          <HydrationSafeDiv className="animate-pulse h-10 w-32 bg-muted rounded"></HydrationSafeDiv>
        </HydrationSafeDiv>
      </nav>
    )
  }

  return (
    <nav className="fixed top-0 left-0 w-full text-foreground bg-background/80 backdrop-blur-md shadow-lg border-b border-border h-20 z-[60] px-4">
      <HydrationSafeDiv className="container mx-auto flex justify-between items-center h-full">
        {/* Logo */}
        <Link href="/" className="text-lg font-bold hover:text-muted-foreground flex items-center">
          <span className="text-primary mr-2">
            <ClientSafeIcon icon={ShoppingCart} className="h-5 w-5" />
          </span>
          EasyMarket
        </Link>

        {/* Desktop Search Bar */}
        <div className="hidden lg:block flex-1 mx-[3%] max-w-lg">
          <SearchBar variant="default" size="md" />
        </div>

        {/* Tablet Search Bar */}
        <div className="hidden md:block lg:hidden flex-1 mx-[2%] max-w-sm">
          <SearchBar variant="compact" size="sm" />
        </div>

        {/* Mobile Search Toggle */}
        <MobileSearchToggle className="mr-2" />

        {/* Hamburger Menu */}
        <Button
          aria-label="Menu"
          variant="ghost"
          size="icon"
          className="md:hidden text-foreground hover:bg-accent hover:text-accent-foreground hover:rounded p-2 focus:outline-none transition-colors"
          onClick={toggleMenu}
        >
          {menuOpen ? <ClientSafeIcon icon={X} className="h-5 w-5" /> : <ClientSafeIcon icon={Menu} className="h-5 w-5" />}
        </Button>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center space-x-2 text-foreground">
          <Link
            href="/"
            className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${isActive("/") ? "bg-primary text-primary-foreground" : ""
              }`}
          >
            Home
          </Link>

          <Link
            href="/product"
            className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${isActive("/product") ? "bg-primary text-primary-foreground" : ""
              }`}
          >
            Products
          </Link>

          {isAuthenticated && (
            <Link
              href="/dashboard"
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${isActive("/dashboard") ? "bg-primary text-primary-foreground" : ""
                }`}
            >
              Dashboard
            </Link>
          )}

          <Link
            href="/cart"
            className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${isActive("/cart") ? "bg-primary text-primary-foreground" : ""
              }`}
          >
            <ClientSafeIcon icon={ShoppingCart} className="mr-1 h-4 w-4" />
            Cart
          </Link>

          <Link
            href="/wishlist"
            className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${isActive("/wishlist") ? "bg-primary text-primary-foreground" : ""
              }`}
          >
            <ClientSafeIcon icon={Heart} className="mr-1 h-4 w-4" />
            Wishlist
          </Link>

          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <NotificationPopup />
          </div>

          {isAuthenticated ? (
            <div className="flex items-center ml-2">
              <Link href="/user/profile" className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold mr-2 border border-primary/20">
                  {user?.firstName?.charAt(0) || user?.username?.charAt(0) || "U"}
                </div>
                <span className="hidden lg:inline text-sm font-medium mr-2 text-foreground">
                  {user?.firstName || user?.username || "User"}
                </span>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="ml-1 px-3 py-2 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          ) : (
            <Link
              href="/auth/signin"
              className="ml-2 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </HydrationSafeDiv>

      {/* Mobile Navigation Menu */}
      {menuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[55] md:hidden"
            onClick={() => setMenuOpen(false)}
          />

          {/* Mobile Menu */}
          <div className="absolute top-full left-0 right-0 md:hidden bg-background/98 backdrop-blur-md text-foreground shadow-xl border-b border-border z-[65] max-h-[calc(100vh-80px)] overflow-y-auto">
            {/* Mobile Search */}
            <div className="p-4 border-b border-border">
              <SearchBar variant="mobile" size="lg" placeholder="Search products..." />
            </div>

          <div className="px-4 py-4 space-y-2">
            <Link
              href="/"
              className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors ${isActive("/") ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              onClick={() => setMenuOpen(false)}
            >
              <ClientSafeIcon icon={Home} className="mr-3 h-5 w-5" />
              Home
            </Link>

            <Link
              href="/product"
              className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors ${isActive("/product") ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              onClick={() => setMenuOpen(false)}
            >
              <ClientSafeIcon icon={Package} className="mr-3 h-5 w-5" />
              Products
            </Link>

            {isAuthenticated && (
              <Link
                href="/dashboard"
                className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors ${isActive("/dashboard") ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                onClick={() => setMenuOpen(false)}
              >
                <ClientSafeIcon icon={LayoutDashboard} className="mr-3 h-5 w-5" />
                Dashboard
              </Link>
            )}

            <Link
              href="/cart"
              className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors ${isActive("/cart") ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              onClick={() => setMenuOpen(false)}
            >
              <ClientSafeIcon icon={ShoppingCart} className="mr-3 h-5 w-5" />
              Cart
            </Link>

            <Link
              href="/wishlist"
              className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors ${isActive("/wishlist") ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              onClick={() => setMenuOpen(false)}
            >
              <ClientSafeIcon icon={Heart} className="mr-3 h-5 w-5" />
              Wishlist
            </Link>

            {/* Theme Toggle and Notifications Section */}
            <div className="border-t border-border pt-4 mt-4">
              <div className="flex items-center justify-between px-4 py-2">
                <span className="text-sm font-medium text-muted-foreground">Settings</span>
                <div className="flex items-center space-x-2">
                  <ThemeToggle />
                  <NotificationPopup />
                </div>
              </div>
            </div>

            {/* User Section */}
            <div className="border-t border-border pt-4 mt-4">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/user/profile"
                    className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors ${isActive("/user/profile") ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-accent hover:text-accent-foreground"
                      }`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <User className="mr-3 h-5 w-5" />
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full mt-2 mx-4 px-4 py-3 text-base font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-lg hover:bg-destructive/20 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/auth/signin"
                  className="block mx-4 px-4 py-3 rounded-lg text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 text-center transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
          </div>
        </>
      )}
    </nav>
  )
}

export default Navigation
