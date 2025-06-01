import { useState, useEffect, useRef, useCallback } from 'react';

interface ContainerWidthHook {
  containerRef: React.RefObject<HTMLDivElement | null>;
  width: number;
  getOptimalColumns: () => number;
  getGridBreakpoints: () => {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

export function useContainerWidth(
  minCardWidth: number = 280,
  maxColumns: number = 4
): ContainerWidthHook {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setWidth(rect.width);
      }
    };

    // Initial measurement
    updateWidth();

    // Create ResizeObserver to watch container size changes
    const resizeObserver = new ResizeObserver(updateWidth);
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Also listen to window resize as fallback
    window.addEventListener('resize', updateWidth);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const getOptimalColumns = useCallback((): number => {
    if (width === 0) return 1;

    // Calculate how many cards can fit with spacing
    const spacing = 24; // 3 * 8px (Material-UI spacing)
    const availableWidth = width - spacing;
    const possibleColumns = Math.floor(availableWidth / (minCardWidth + spacing));

    return Math.min(Math.max(possibleColumns, 1), maxColumns);
  }, [width, minCardWidth, maxColumns]);

  const getGridBreakpoints = useCallback(() => {
    const columns = getOptimalColumns();
    const gridValue = 12 / columns;

    // Return responsive breakpoints based on optimal columns
    return {
      xs: 12, // Always full width on mobile
      sm: width < 600 ? 12 : Math.max(6, gridValue),
      md: width < 900 ? 6 : gridValue,
      lg: gridValue,
      xl: gridValue,
    };
  }, [width, getOptimalColumns]);

  return {
    containerRef,
    width,
    getOptimalColumns,
    getGridBreakpoints,
  };
}
