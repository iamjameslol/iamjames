'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

type Wipe = (action: () => void) => void;

const WipeContext = createContext<Wipe>((action) => action());

/** Run an action (open/close overlay, navigate) behind the panel wipe. */
export function useWipe() {
  return useContext(WipeContext);
}

const PANELS = [0, 1, 2, 3, 4, 5];
const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const IN_MS = 430;
const OUT_MS = 620;

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle');
  const busy = useRef(false);
  const timers = useRef<number[]>([]);
  const firstRender = useRef(true);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const run = useCallback((action: () => void) => {
    if (busy.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      action();
      return;
    }
    busy.current = true;
    setPhase('in');
    const t1 = window.setTimeout(() => {
      action();
      setPhase('out');
      const t2 = window.setTimeout(() => {
        setPhase('idle');
        busy.current = false;
      }, OUT_MS);
      timers.current.push(t2);
    }, IN_MS);
    timers.current.push(t1);
  }, []);

  // Intercept clicks on internal links (including next/link) and wipe first.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('/') || href.startsWith('//')) return;

      const url = new URL(href, window.location.href);
      const samePath = url.pathname === window.location.pathname;
      // Same page anchors and same page links: let the browser / Next handle them.
      if (samePath) return;

      e.preventDefault();
      e.stopPropagation();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        router.push(href);
        return;
      }
      run(() => router.push(href));
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [run, router]);

  // Browser back/forward or programmatic navigation: play a quick wipe.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (busy.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    busy.current = true;
    setPhase('in');
    const t = window.setTimeout(() => {
      setPhase('out');
      const t2 = window.setTimeout(() => {
        setPhase('idle');
        busy.current = false;
      }, OUT_MS);
      timers.current.push(t2);
    }, 60);
    timers.current.push(t);
  }, [pathname]);

  // First load: let the panels lift away.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    busy.current = true;
    setPhase('in');
    const raf = requestAnimationFrame(() => {
      const t = window.setTimeout(() => {
        setPhase('out');
        const t2 = window.setTimeout(() => {
          setPhase('idle');
          busy.current = false;
        }, OUT_MS);
        timers.current.push(t2);
      }, 80);
      timers.current.push(t);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => () => clearTimers(), []);

  return (
    <WipeContext.Provider value={run}>
      {children}
      <div className="fixed inset-0 z-[300] pointer-events-none flex" aria-hidden="true">
        {PANELS.map((i) => (
          <motion.span
            key={i}
            className="flex-1 h-full bg-[#0a0914] border-r border-[#00ff99]/15 last:border-r-0 origin-bottom"
            initial={{ y: '100%' }}
            animate={phase === 'in' ? { y: '0%' } : phase === 'out' ? { y: '-100%' } : { y: '100%' }}
            transition={{
              duration: phase === 'in' ? 0.4 : 0.5,
              ease: EASE,
              delay: phase === 'idle' ? 0 : (phase === 'in' ? i : 5 - i) * 0.05,
            }}
          >
            <span className="absolute inset-x-0 bottom-0 h-px bg-accent/50" />
          </motion.span>
        ))}
      </div>
    </WipeContext.Provider>
  );
}
