"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export function ScrollAwareHeader({ children }: { children: ReactNode }) {
  const headerRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);

  useLayoutEffect(() => {
    const header = headerRef.current;
    const scrollContainer = header?.closest<HTMLElement>(".app-shell");
    if (!header || !scrollContainer) return;

    const updateScrolledState = () => setIsScrolled(scrollContainer.scrollTop > 12);
    const updateHeaderHeight = () => setHeaderHeight(Math.ceil(header.getBoundingClientRect().height));
    const resizeObserver = new ResizeObserver(updateHeaderHeight);

    updateScrolledState();
    updateHeaderHeight();
    resizeObserver.observe(header);
    scrollContainer.addEventListener("scroll", updateScrolledState, { passive: true });

    return () => {
      resizeObserver.disconnect();
      scrollContainer.removeEventListener("scroll", updateScrolledState);
    };
  }, []);

  return (
    <>
      <div className="sticky-app-header" data-scrolled={isScrolled ? "true" : "false"} ref={headerRef}>
        {children}
      </div>
      <div className="sticky-app-header-spacer" style={{ height: headerHeight }} aria-hidden="true" />
    </>
  );
}
