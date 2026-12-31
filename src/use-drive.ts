import { useEffect, useState } from 'react';
import { type Drive, driveAt } from '@/lib/drive';
import { reduceMotion } from '@/motion';

/** Drives once from start to end. `beside` moves the van off the last pin as it parks, so the pin stays in view. */
export function useDrive(drive: Drive, onEnd: () => void) {
  const [ms, setMs] = useState(() => (reduceMotion() ? drive.ms : 0));
  useEffect(() => {
    if (reduceMotion()) return onEnd();
    const start = Date.now() + 500;
    let last = 0;
    let frame = requestAnimationFrame(function step() {
      const now = Date.now() - start;
      // About 30 steps a second look smooth, and are easy on older phones.
      if (now - last >= 30) setMs(Math.min((last = now), drive.ms));
      if (now < drive.ms) frame = requestAnimationFrame(step);
      else {
        setMs(drive.ms);
        onEnd();
      }
    });
    return () => cancelAnimationFrame(frame);
    // It drives once. Mount it again to replay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const now = driveAt(drive, ms);
  const parked = Math.min(Math.max((ms - drive.ms + 500) / 500, 0), 1);
  return { ...now, bounce: ms > 0 && ms < drive.ms ? Math.sin(ms / 45) * 1.5 : 0, beside: parked * (now.west ? 34 : -34) };
}
