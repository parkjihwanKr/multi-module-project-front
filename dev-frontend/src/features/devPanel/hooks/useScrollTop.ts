import { useCallback, useEffect, useMemo, useState } from "react";

/**
 * 스크롤 위치 임계치(threshold)를 넘으면 visible=true.
 * scrollToTop()으로 부드럽게 최상단으로 이동.
 * targetId가 없으면 window 기준, 있으면 해당 엘리먼트 기준.
 */
export function useScrollTop(options?: {
  threshold?: number;
  targetId?: string;
}) {
  const { threshold = 200, targetId } = options ?? {};
  const [visible, setVisible] = useState(false);

  const targetEl = useMemo<HTMLElement | Window | null>(() => {
    if (typeof window === "undefined") return null;
    if (!targetId) return window;
    return document.getElementById(targetId) ?? null;
  }, [targetId]);

  const getScrollTop = useCallback(() => {
    if (!targetEl) return 0;
    if (targetEl === window) {
      return window.scrollY || document.documentElement.scrollTop || 0;
    }
    return (targetEl as HTMLElement).scrollTop;
  }, [targetEl]);

  useEffect(() => {
    if (!targetEl) return;

    const onScroll = () => {
      const top = getScrollTop();
      setVisible(top > threshold);
    };

    // 초기 상태 반영
    onScroll();

    const opts: AddEventListenerOptions = { passive: true };
    if (targetEl === window) {
      window.addEventListener("scroll", onScroll, opts);
      // target의 크기 변화로 인해 스크롤 가능 여부가 바뀌는 경우도 반영
      window.addEventListener("resize", onScroll, opts);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
    } else {
      (targetEl as HTMLElement).addEventListener("scroll", onScroll, opts);
      return () => (targetEl as HTMLElement).removeEventListener("scroll", onScroll);
    }
  }, [targetEl, threshold, getScrollTop]);

  const scrollToTop = useCallback(() => {
    if (!targetEl) return;
    const behavior: ScrollBehavior = "smooth";
    if (targetEl === window) {
      window.scrollTo({ top: 0, behavior });
    } else {
      (targetEl as HTMLElement).scrollTo({ top: 0, behavior });
    }
  }, [targetEl]);

  return { visible, scrollToTop };
}
