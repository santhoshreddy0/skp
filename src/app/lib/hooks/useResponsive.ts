/**
 * Responsive Design Hook
 *
 * Provides utilities for responsive design patterns, including:
 * - Breakpoint detection
 * - Screen size state
 * - Responsive value selection
 *
 * @example
 * ```tsx
 * const { isMobile, isTablet, isDesktop, screenSize } = useResponsive();
 *
 * return (
 *   <div className={isMobile ? "p-4" : "p-8"}>
 *     Content
 *   </div>
 * );
 * ```
 *
 * @example
 * ```tsx
 * const { breakpoint } = useResponsive();
 * const padding = breakpoint >= 1024 ? "p-8" : "p-4";
 * ```
 */

import { useState, useLayoutEffect, useEffect } from "react";
import { breakpointsPx } from "@lib/design-tokens";

export type ScreenSize = "mobile" | "tablet" | "desktop" | "large-desktop";

export interface UseResponsiveOptions {
  /**
   * Custom breakpoints in pixels
   * Defaults to Tailwind standard breakpoints
   */
  breakpoints?: {
    tablet?: number; // default: 768
    desktop?: number; // default: 1024
    largeDesktop?: number; // default: 1920 (desktop)
  };
}

export interface UseResponsiveReturn {
  /**
   * Current screen width in pixels
   */
  width: number;

  /**
   * Current screen height in pixels
   */
  height: number;

  /**
   * Current breakpoint value (width in pixels)
   */
  breakpoint: number;

  /**
   * Current screen size category
   */
  screenSize: ScreenSize;

  /**
   * True if screen width < tablet breakpoint (default: < 768px)
   */
  isMobile: boolean;

  /**
   * True if screen width >= tablet and < desktop (default: 768px - 1023px)
   */
  isTablet: boolean;

  /**
   * True if screen width >= desktop and < large desktop (default: 1024px - 1535px)
   */
  isDesktop: boolean;

  /**
   * True if screen width >= large desktop (default: >= 1920px, desktop)
   */
  isLargeDesktop: boolean;

  /**
   * Select a value based on current breakpoint
   * @param values Object with breakpoint keys and corresponding values
   * @returns The value for the current breakpoint
   *
   * @example
   * ```tsx
   * const padding = selectResponsive({
   *   mobile: "p-4",
   *   tablet: "p-6",
   *   desktop: "p-8",
   *   largeDesktop: "p-12"
   * });
   * ```
   */
  selectResponsive: <T>(values: {
    mobile?: T;
    tablet?: T;
    desktop?: T;
    largeDesktop?: T;
  }) => T | undefined;

  /**
   * Check if current width matches a specific breakpoint
   * @param minWidth Minimum width in pixels
   * @returns True if current width >= minWidth
   */
  matches: (minWidth: number) => boolean;
}

const DEFAULT_BREAKPOINTS = {
  tablet: 768,
  desktop: 1024,
  largeDesktop: breakpointsPx.desktop,
};

export function useResponsive(
  options: UseResponsiveOptions = {},
): UseResponsiveReturn {
  const breakpoints = {
    ...DEFAULT_BREAKPOINTS,
    ...options.breakpoints,
  };

  // Initialize state with SSR-safe defaults
  const [dimensions, setDimensions] = useState(() => {
    if (typeof window !== "undefined") {
      const initialWidth = window.innerWidth;
      const initialHeight = window.innerHeight;
      // #region agent log
      fetch(
        "http://127.0.0.1:7244/ingest/61a5d486-d7dc-4c7c-844b-99958125e009",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: "useResponsive.ts:129",
            message: "Client-side initial state",
            data: {
              initialWidth,
              initialHeight,
              breakpoint: breakpoints.tablet - 1,
            },
            timestamp: Date.now(),
            sessionId: "debug-session",
            runId: "run1",
            hypothesisId: "C",
          }),
        },
      ).catch(() => {});
      // #endregion
      return {
        width: initialWidth,
        height: initialHeight,
      };
    }
    // SSR default - assume mobile
    // #region agent log
    // SSR - no fetch available, log will be written on client hydration
    // #endregion
    return {
      width: breakpoints.tablet - 1,
      height: 800,
    };
  });

  // Use useLayoutEffect to prevent layout shift
  useLayoutEffect(() => {
    const updateDimensions = () => {
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;
      // #region agent log
      fetch(
        "http://127.0.0.1:7244/ingest/61a5d486-d7dc-4c7c-844b-99958125e009",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: "useResponsive.ts:145",
            message: "Resize event - updating dimensions",
            data: {
              newWidth,
              newHeight,
              oldWidth: dimensions.width,
              oldHeight: dimensions.height,
            },
            timestamp: Date.now(),
            sessionId: "debug-session",
            runId: "run1",
            hypothesisId: "B",
          }),
        },
      ).catch(() => {});
      // #endregion
      setDimensions({
        width: newWidth,
        height: newHeight,
      });
    };

    // Initial check
    // #region agent log
    fetch("http://127.0.0.1:7244/ingest/61a5d486-d7dc-4c7c-844b-99958125e009", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "useResponsive.ts:153",
        message: "Initial dimension check",
        data: {
          width: window.innerWidth,
          height: window.innerHeight,
          isSSR: typeof window === "undefined",
        },
        timestamp: Date.now(),
        sessionId: "debug-session",
        runId: "run1",
        hypothesisId: "C",
      }),
    }).catch(() => {});
    // #endregion
    updateDimensions();

    // Listen for resize events
    window.addEventListener("resize", updateDimensions);

    // Cleanup
    return () => {
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  const { width, height } = dimensions;
  const breakpoint = width;

  // Determine screen size category
  const screenSize: ScreenSize =
    width >= breakpoints.largeDesktop
      ? "large-desktop"
      : width >= breakpoints.desktop
        ? "desktop"
        : width >= breakpoints.tablet
          ? "tablet"
          : "mobile";

  // #region agent log
  if (typeof window !== "undefined") {
    fetch("http://127.0.0.1:7244/ingest/61a5d486-d7dc-4c7c-844b-99958125e009", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "useResponsive.ts:164",
        message: "Screen size calculation",
        data: {
          width,
          height,
          screenSize,
          breakpoints,
          isLargeDesktop: width >= breakpoints.largeDesktop,
          isDesktop: width >= breakpoints.desktop,
          isTablet: width >= breakpoints.tablet,
        },
        timestamp: Date.now(),
        sessionId: "debug-session",
        runId: "run1",
        hypothesisId: "A",
      }),
    }).catch(() => {});
  }
  // #endregion

  // Boolean flags for convenience
  const isMobile = width < breakpoints.tablet;
  const isTablet = width >= breakpoints.tablet && width < breakpoints.desktop;
  const isDesktop =
    width >= breakpoints.desktop && width < breakpoints.largeDesktop;
  const isLargeDesktop = width >= breakpoints.largeDesktop;

  // Select responsive value based on current breakpoint
  const selectResponsive = <T>(values: {
    mobile?: T;
    tablet?: T;
    desktop?: T;
    largeDesktop?: T;
  }): T | undefined => {
    if (isLargeDesktop && values.largeDesktop !== undefined) {
      return values.largeDesktop;
    }
    if (isDesktop && values.desktop !== undefined) {
      return values.desktop;
    }
    if (isTablet && values.tablet !== undefined) {
      return values.tablet;
    }
    if (isMobile && values.mobile !== undefined) {
      return values.mobile;
    }
    // Fallback: return first available value
    return (
      values.largeDesktop ?? values.desktop ?? values.tablet ?? values.mobile
    );
  };

  // Check if width matches a specific breakpoint
  const matches = (minWidth: number): boolean => {
    return width >= minWidth;
  };

  return {
    width,
    height,
    breakpoint,
    screenSize,
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    selectResponsive,
    matches,
  };
}

/**
 * Custom hook for laptop vs desktop breakpoint (from design tokens).
 * Used in Job Updates and similar pages.
 *
 * @example
 * ```tsx
 * const { isLaptop, isDesktop } = useLaptopDesktop();
 *
 * return (
 *   <div className={isLaptop ? "w-[1613px]" : "w-full max-w-[1712px]"}>
 *     Content
 *   </div>
 * );
 * ```
 */
export function useLaptopDesktop() {
  const desktopPx = breakpointsPx.desktop;
  const laptopPx = breakpointsPx.laptop;

  // Use useState with SSR-safe default that matches client initial render
  // SSR must default to laptop (< desktop) to prevent hydration mismatch
  const [dimensions, setDimensions] = useState(() => {
    if (typeof window !== "undefined") {
      return {
        width: window.innerWidth,
        height: window.innerHeight,
      };
    }
    return {
      width: laptopPx,
      height: 900,
    };
  });

  // Use useLayoutEffect to prevent layout shift
  useLayoutEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    // Initial check
    updateDimensions();

    // Listen for resize events
    window.addEventListener("resize", updateDimensions);

    // Cleanup
    return () => {
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  const { width } = dimensions;
  const isLaptop = width < desktopPx;
  const isDesktop = width >= desktopPx;
  const calculatedScreenSize = isDesktop
    ? ("desktop" as const)
    : ("laptop" as const);

  return {
    width,
    isLaptop,
    isDesktop,
    screenSize: calculatedScreenSize,
    matches: (minWidth: number) => width >= minWidth,
  };
}
