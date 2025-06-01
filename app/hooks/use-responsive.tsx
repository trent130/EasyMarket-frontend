import * as React from "react"

// Define breakpoints matching Tailwind CSS defaults
const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const

type Breakpoint = keyof typeof BREAKPOINTS
type BreakpointState = Record<Breakpoint, boolean> & {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  currentBreakpoint: Breakpoint | 'xs'
}

export function useResponsive(): BreakpointState {
  const [breakpoints, setBreakpoints] = React.useState<BreakpointState>(() => ({
    sm: false,
    md: false,
    lg: false,
    xl: false,
    '2xl': false,
    isMobile: true,
    isTablet: false,
    isDesktop: false,
    currentBreakpoint: 'xs' as const,
  }))

  React.useEffect(() => {
    const updateBreakpoints = () => {
      const width = window.innerWidth
      
      const newBreakpoints: BreakpointState = {
        sm: width >= BREAKPOINTS.sm,
        md: width >= BREAKPOINTS.md,
        lg: width >= BREAKPOINTS.lg,
        xl: width >= BREAKPOINTS.xl,
        '2xl': width >= BREAKPOINTS['2xl'],
        isMobile: width < BREAKPOINTS.md,
        isTablet: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
        isDesktop: width >= BREAKPOINTS.lg,
        currentBreakpoint: getCurrentBreakpoint(width),
      }
      
      setBreakpoints(newBreakpoints)
    }

    // Create media query listeners for each breakpoint
    const mediaQueries = Object.entries(BREAKPOINTS).map(([key, value]) => {
      const mql = window.matchMedia(`(min-width: ${value}px)`)
      mql.addEventListener('change', updateBreakpoints)
      return { key, mql }
    })

    // Initial update
    updateBreakpoints()

    // Cleanup
    return () => {
      mediaQueries.forEach(({ mql }) => {
        mql.removeEventListener('change', updateBreakpoints)
      })
    }
  }, [])

  return breakpoints
}

function getCurrentBreakpoint(width: number): Breakpoint | 'xs' {
  if (width >= BREAKPOINTS['2xl']) return '2xl'
  if (width >= BREAKPOINTS.xl) return 'xl'
  if (width >= BREAKPOINTS.lg) return 'lg'
  if (width >= BREAKPOINTS.md) return 'md'
  if (width >= BREAKPOINTS.sm) return 'sm'
  return 'xs'
}

// Hook for specific breakpoint checks
export function useBreakpoint(breakpoint: Breakpoint): boolean {
  const { [breakpoint]: isActive } = useResponsive()
  return isActive
}

// Hook for mobile-first responsive values
export function useResponsiveValue<T>(values: {
  xs?: T
  sm?: T
  md?: T
  lg?: T
  xl?: T
  '2xl'?: T
}): T | undefined {
  const { currentBreakpoint } = useResponsive()

  // Find the appropriate value based on current breakpoint
  const breakpointOrder: (Breakpoint | 'xs')[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
  const currentIndex = breakpointOrder.indexOf(currentBreakpoint)

  // Look for the value at current breakpoint or the closest smaller one
  const orderedBreakpoints = breakpointOrder.slice(0, currentIndex + 1).reverse()

  const matchingBreakpoint = orderedBreakpoints.find(bp => values[bp] !== undefined)
  return matchingBreakpoint ? values[matchingBreakpoint] : undefined
}

// Legacy compatibility
export const useIsMobile = () => {
  const { isMobile } = useResponsive()
  return isMobile
}
