"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function isModifiedClick(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export function RouteProgress() {
  const pathname = usePathname();
  const [isActive, setIsActive] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clearHideTimer = () => {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || isModifiedClick(event)) {
        return;
      }

      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!(target instanceof HTMLAnchorElement)) {
        return;
      }

      const href = target.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      const url = new URL(target.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) {
        return;
      }

      clearHideTimer();
      setIsActive(true);
    };

    const handleBeforeUnload = () => {
      clearHideTimer();
      setIsActive(true);
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearHideTimer();
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }

    hideTimer.current = setTimeout(() => {
      setIsActive(false);
      hideTimer.current = null;
    }, 360);
  }, [isActive, pathname]);

  return (
    <>
      <div
        aria-hidden="true"
        className={[
          "route-progress fixed inset-x-0 top-0 z-[100] h-[3px] origin-left",
          isActive ? "route-progress-active opacity-100" : "opacity-0",
        ].join(" ")}
      />
      <span aria-live="polite" className="sr-only" role="status">
        {isActive ? "Chargement de la page" : ""}
      </span>
    </>
  );
}
