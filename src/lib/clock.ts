import { useEffect, useRef } from 'react';

const TICK = 100;

/** Takt für Spiele gegen die Zeit: meldet die vergangenen Millisekunden. Im Hintergrund steht die Uhr. */
export function useClock(onTick: (dt: number) => void) {
  const cb = useRef(onTick);
  cb.current = onTick;
  useEffect(() => {
    let last = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      const dt = document.hidden ? 0 : Math.min(now - last, TICK * 5);
      last = now;
      cb.current(dt);
    }, TICK);
    return () => clearInterval(t);
  }, []);
}
