"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import SearchBar from "./search/SearchBar"
import { ShoppingCart, Heart, Bell, User, LayoutDashboard, Menu, X, Home, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import NotificationPopup from "./NotificationPopup"
import { useAuth } from "@/contexts/AuthContext"
import ThemeToggle from "./theme/ThemeToggle"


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
      <nav className="fixed top-0 left-0 w-full text-foreground bg-background shadow-lg border-border p-4 z-[60] px-4 mb-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link href="/" className="text-lg font-bold hover:text-muted-foreground">
            EasyMarket
          </Link>
          <div className="animate-pulse h-10 w-32 bg-muted rounded"></div>
        </div>
      </nav>
    )
  }

  return (
    <nav className="fixed top-0 left-0 w-full text-foreground bg-background shadow-lg border-border p-4 z-[60] px-4 mb-4">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="text-lg font-bold hover:text-muted-foreground flex items-center">
          <span className="text-primary mr-2">
            <ShoppingCart className="h-5 w-5" />
          </span>
          EasyMarket
        </Link>

        {/* Search Bar */}
        <div className="hidden md:block flex-1 mx-[5%] max-w-md">
          <SearchBar />
        </div>

        {/* Hamburger Menu */}
        <Button
          aria-label="Menu"
          variant="ghost"
          size="icon"
          className="md:hidden text-foreground hover:bg-accent hover:text-accent-foreground hover:rounded p-2 focus:outline-none transition-colors"
          onClick={toggleMenu}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
            <ShoppingCart className="mr-1 h-4 w-4" />
            Cart
          </Link>

          <Link
            href="/wishlist"
            className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${isActive("/wishlist") ? "bg-primary text-primary-foreground" : ""
              }`}
          >
            <Heart className="mr-1 h-4 w-4" />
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
      </div>

      {/* Mobile Navigation Menu */}
      {menuOpen && (
        <div className="md:hidden bg-background text-foreground py-2 mt-2 rounded-md shadow-lg border border-border">
          {/* Mobile Search */}
          <div className="">
            <SearchBar />
          </div>

          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link
              href="/"
              className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${isActive("/") ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground"
                }`}
            >
              <Home className="mr-2 h-5 w-5" />
              Home
            </Link>

            <Link
              href="/product"
              className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${isActive("/product") ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground"
                }`}
            >
              <Package className="mr-2 h-5 w-5" />
              Products
            </Link>

            {isAuthenticated && (
              <Link
                href="/dashboard"
                className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${isActive("/dashboard") ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground"
                  }`}
              >
                <LayoutDashboard className="mr-2 h-5 w-5" />
                Dashboard
              </Link>
            )}

            <Link
              href="/cart"
              className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${isActive("/cart") ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground"
                }`}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              Cart
            </Link>

            <Link
              href="/wishlist"
              className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${isActive("/wishlist") ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground"
                }`}
            >
              <Heart className="mr-2 h-5 w-5" />
              Wishlist
            </Link>

            <div className={`flex items-center px-3 py-2 rounded-md text-base font-medium hover:bg-accent hover:text-accent-foreground`}>
              <Bell className="mr-2 h-5 w-5" />
              Notifications
            </div>

            {isAuthenticated ? (
              <>
                <Link
                  href="/user/profile"
                  className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${isActive("/user/profile") ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground"
                    }`}
                >
                  <User className="mr-2 h-5 w-5" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium text-destructive bg-background border border-border rounded-md hover:bg-destructive/10"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/auth/signin"
                className="block px-3 py-2 rounded-md text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 mx-2 text-center"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navigation
