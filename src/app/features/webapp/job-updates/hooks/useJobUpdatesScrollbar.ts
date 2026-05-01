/**
 * Custom hook for managing scrollbar state and calculations
 * Handles scrollbar thumb position and dimensions for the applied jobs list
 */

import {
  useState,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";

interface UseJobUpdatesScrollbarProps {
  isLaptop: boolean;
  appliedJobsCount: number;
  activeTab: "applied" | "saved" | "matches";
}

interface ScrollbarState {
  scrollPosition: number;
  scrollHeight: number;
  clientHeight: number;
  thumbHeight: number;
  thumbTop: number;
  hasScrollableContent: boolean;
}

export function useJobUpdatesScrollbar({
  isLaptop,
  appliedJobsCount,
  activeTab,
}: UseJobUpdatesScrollbarProps): {
  leftCardsRef: RefObject<HTMLDivElement>;
  scrollbarRef: RefObject<HTMLDivElement>;
  scrollbarState: ScrollbarState;
} {
  const leftCardsRef = useRef<HTMLDivElement>(null);
  const scrollbarRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [scrollHeight, setScrollHeight] = useState(0);
  const [clientHeight, setClientHeight] = useState(0);

  // Calculate scrollbar thumb position and size for left cards
  // Use useLayoutEffect for synchronous DOM measurement
  useLayoutEffect(() => {
    const leftCards = leftCardsRef.current;
    if (!leftCards) return;

    const updateScrollInfo = () => {
      const newScrollHeight = leftCards.scrollHeight;
      const newClientHeight = leftCards.clientHeight;
      setScrollPosition(leftCards.scrollTop);
      setScrollHeight(newScrollHeight);
      setClientHeight(newClientHeight);
    };

    // Initial synchronous update
    updateScrollInfo();

    // Also update after a short delay to catch any async layout changes
    const timeoutId = setTimeout(updateScrollInfo, 100);

    leftCards.addEventListener("scroll", updateScrollInfo);
    window.addEventListener("resize", updateScrollInfo);

    return () => {
      clearTimeout(timeoutId);
      leftCards.removeEventListener("scroll", updateScrollInfo);
      window.removeEventListener("resize", updateScrollInfo);
    };
  }, [appliedJobsCount, activeTab]); // Re-run when applied jobs change or tab changes

  // Calculate scrollbar thumb dimensions
  const scrollbarTrackHeight = isLaptop ? 575 : 664;
  const scrollableHeight = scrollHeight - clientHeight;

  // Check if we have scrollable content - use DOM check as fallback
  const hasScrollableContent = useMemo(() => {
    if (scrollableHeight > 0) return true;
    // Fallback: check DOM directly if state not updated yet
    if (leftCardsRef.current) {
      const el = leftCardsRef.current;
      return el.scrollHeight > el.clientHeight;
    }
    return false;
  }, [scrollableHeight, appliedJobsCount]);

  const thumbHeight =
    hasScrollableContent && scrollHeight > 0
      ? Math.max(
          43,
          Math.min(
            scrollbarTrackHeight,
            (clientHeight / scrollHeight) * scrollbarTrackHeight,
          ),
        )
      : 0;
  const maxThumbTop = scrollbarTrackHeight - thumbHeight;
  const thumbTop =
    hasScrollableContent && scrollableHeight > 0
      ? (scrollPosition / scrollableHeight) * maxThumbTop
      : 0;

  return {
    leftCardsRef: leftCardsRef as RefObject<HTMLDivElement>,
    scrollbarRef: scrollbarRef as RefObject<HTMLDivElement>,
    scrollbarState: {
      scrollPosition,
      scrollHeight,
      clientHeight,
      thumbHeight,
      thumbTop,
      hasScrollableContent,
    },
  };
}
