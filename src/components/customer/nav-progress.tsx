"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { MorphLoader } from "@/components/shared/morph-loader";

const SHOW_AFTER = 200; // ms: quick actions never flash a loader

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [pill, setPill] = useState<string | null>(null);
  // a page or section loader is already on screen: the pill stays hidden so only one loader shows
  const [covered, setCovered] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pillTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const running = useRef(false);
  const requests = useRef(0);

  function stopTimers() {
    if (timer.current) clearInterval(timer.current);
    if (safety.current) clearTimeout(safety.current);
    timer.current = null;
    safety.current = null;
  }

  /** Shows the "Loading" pill if the work is still going after a short wait. */
  function armPill(text: string) {
    if (pillTimer.current) return;
    pillTimer.current = setTimeout(() => setPill(text), SHOW_AFTER);
  }

  function clearPill() {
    if (pillTimer.current) clearTimeout(pillTimer.current);
    pillTimer.current = null;
    setPill(null);
  }

  function finish() {
    if (!running.current) return;
    running.current = false;
    stopTimers();
    if (requests.current === 0) clearPill();
    setWidth(100);
    setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 260);
  }

  function start() {
    if (running.current) return;
    running.current = true;
    setVisible(true);
    setWidth(10);
    timer.current = setInterval(() => setWidth((value) => value + (90 - value) * 0.14), 140);
    safety.current = setTimeout(finish, 10000);
  }

  useEffect(() => {
    const check = () => setCovered(Boolean(document.querySelector("[data-loader]")));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // the page changed: complete the bar
  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  // a link was clicked: start the bar right away, before the next page arrives
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      stopTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a button sent a request to the server (save, send, upload...): show that something is happening
  useEffect(() => {
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const own = url.startsWith("/api/") || url.startsWith(`${window.location.origin}/api/`);
      if (!own) return original(input, init);
      requests.current += 1;
      armPill("Working…");
      try {
        return await original(input, init);
      } finally {
        requests.current = Math.max(0, requests.current - 1);
        if (requests.current === 0 && !running.current) clearPill();
      }
    };
    return () => {
      window.fetch = original;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]">
        <div style={{ width: `${width}%`, opacity: visible ? 1 : 0 }} className="h-full rounded-r-full bg-primary transition-[width,opacity] duration-200 ease-out" />
      </div>
      {pill && !covered && (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-0 z-[200] grid place-items-center bg-background/20 backdrop-blur-[1.5px]">
          <div className="flex items-center gap-3 rounded-full border bg-card px-5 py-3 text-sm font-medium shadow-xl">
            <MorphLoader size={34} /> {pill}
          </div>
        </div>
      )}
    </>
  );
}

/** Feedback for every click: a progress line and a "Loading" pill when a page or an action takes more than a moment. */
export function NavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
