import { useEffect, useState } from 'react';
import type { Route } from '@/lib/route';
import { reduceMotion } from '@/motion';

/** How much of the road is drawn, from 0 to 1. It goes once, starting and ending gently. Mount it again to replay. */
export function useRouteLine(route: Route, onEnd: () => void) {
  const [ms, setMs] = useState(() => (reduceMotion() ? route.ms : 0));
  useEffect(() => {
    if (reduceMotion()) return onEnd();
    const start = performance.now() + 300;
    let frame = requestAnimationFrame(function step() {
      const now = performance.now() - start;
      setMs(Math.min(Math.max(now, 0), route.ms));
      if (now < route.ms) frame = requestAnimationFrame(step);
      else onEnd();
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const part = ms / route.ms;
  return part * part * (3 - 2 * part);
}
