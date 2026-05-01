import {
  useState,
  useLayoutEffect,
  useRef,
  useCallback,
  type RefObject,
  type MouseEvent as ReactMouseEvent,
} from "react";

export interface UseCustomScrollbarOptions {
  trackHeight: number;
  minThumbHeight?: number;
  deps?: unknown[];
}

export interface UseCustomScrollbarReturn {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  scrollbarRef: RefObject<HTMLDivElement | null>;
  thumbRef: RefObject<HTMLDivElement | null>;
  thumbHeight: number;
  hasScrollableContent: boolean;
  isDragging: boolean;
  handleScrollbarClick: (e: ReactMouseEvent<HTMLDivElement>) => void;
  handleThumbMouseDown: (e: ReactMouseEvent<HTMLDivElement>) => void;
}

export function useCustomScrollbar({
  trackHeight,
  minThumbHeight = 40,
  deps = [],
}: UseCustomScrollbarOptions): UseCustomScrollbarReturn {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollbarRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);

  const [thumbHeight, setThumbHeight] = useState(0);
  const [hasScrollableContent, setHasScrollableContent] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const internals = useRef({ thumbHeight: 0, trackHeight });
  internals.current.trackHeight = trackHeight; // always current

  const updateThumbPosition = useCallback(() => {
    const container = scrollContainerRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const scrollableH = scrollHeight - clientHeight;
    if (scrollableH <= 0) return;

    const maxThumbTop =
      internals.current.trackHeight - internals.current.thumbHeight;
    const thumbTop = (scrollTop / scrollableH) * maxThumbTop;

    thumb.style.transform = `translateY(${thumbTop}px)`;
  }, []);

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const measureSize = () => {
      const { scrollHeight, clientHeight } = container;
      const scrollableH = scrollHeight - clientHeight;
      const hasScrollable = scrollableH > 0;

      const newThumbH =
        hasScrollable && scrollHeight > 0
          ? Math.max(
              minThumbHeight,
              Math.min(
                trackHeight,
                (clientHeight / scrollHeight) * trackHeight,
              ),
            )
          : 0;

      setThumbHeight(newThumbH);
      setHasScrollableContent(hasScrollable);

      internals.current.thumbHeight = newThumbH;

      updateThumbPosition();
    };

    measureSize();
    const tid = setTimeout(measureSize, 100);

    container.addEventListener("scroll", updateThumbPosition, {
      passive: true,
    });

    const observer = new ResizeObserver(measureSize);
    observer.observe(container);

    return () => {
      clearTimeout(tid);
      container.removeEventListener("scroll", updateThumbPosition);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackHeight, minThumbHeight, updateThumbPosition, ...deps]);

  const handleScrollbarClick = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const clickPercent = (e.clientY - rect.top) / rect.height;
      const { scrollHeight, clientHeight } = container;
      container.scrollTop = clickPercent * (scrollHeight - clientHeight);
    },
    [],
  );

  const handleThumbMouseDown = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);

      const container = scrollContainerRef.current;
      if (!container) return;

      const startY = e.clientY;
      const startScrollTop = container.scrollTop;
      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;

      const snapThumbH = Math.max(
        minThumbHeight,
        scrollHeight > 0
          ? Math.min(trackHeight, (clientHeight / scrollHeight) * trackHeight)
          : minThumbHeight,
      );
      const ratio = maxScroll / Math.max(1, trackHeight - snapThumbH);

      const onMouseMove = (ev: MouseEvent) => {
        const next = startScrollTop + (ev.clientY - startY) * ratio;
        container.scrollTop = Math.max(0, Math.min(maxScroll, next));
      };

      const onMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    },
    [trackHeight, minThumbHeight],
  );

  return {
    scrollContainerRef,
    scrollbarRef,
    thumbRef,
    thumbHeight,
    hasScrollableContent,
    isDragging,
    handleScrollbarClick,
    handleThumbMouseDown,
  };
}
