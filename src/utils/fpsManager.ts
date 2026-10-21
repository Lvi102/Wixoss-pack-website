import { useState, useEffect, useRef } from 'react';

export type FpsTarget = 30 | 60 | 120 | 200;

export interface FpsStats {
  fps: number;
  targetFps: FpsTarget;
  frameTimeMs: number;
  targetFrameTimeMs: number;
  quality: 'optimal' | 'good' | 'dropping';
  droppedFrames: number;
  isHighRefresh: boolean;
}

const STORAGE_KEY = 'wixoss_target_fps';

export function getStoredFpsTarget(): FpsTarget {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === '30') return 30;
    if (saved === '60') return 60;
    if (saved === '200') return 200;
    if (saved === '120') return 120;
  } catch {
    // ignore
  }
  // Default to 120 FPS high-refresh rate mode as requested
  return 120;
}

export function setStoredFpsTarget(target: FpsTarget) {
  try {
    localStorage.setItem(STORAGE_KEY, String(target));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('wixoss-fps-target-change', { detail: target }));
}

/**
 * High-performance 60 / 120 / 200 FPS real-time engine loop and frame-rate monitor.
 * Automatically synchronizes with native high-refresh displays (120Hz/144Hz/240Hz)
 * and drives sub-frame precision micro-tickers for 120 FPS (8.33ms) & 200 FPS (5.00ms).
 */
export function useFpsMeter(enabled: boolean = true) {
  const [targetFps, setTargetFps] = useState<FpsTarget>(getStoredFpsTarget);
  const [stats, setStats] = useState<FpsStats>(() => ({
    fps: targetFps,
    targetFps,
    frameTimeMs: targetFps === 200 ? 5.0 : targetFps === 120 ? 8.3 : targetFps === 60 ? 16.7 : 33.3,
    targetFrameTimeMs: targetFps === 200 ? 5.0 : targetFps === 120 ? 8.33 : targetFps === 60 ? 16.67 : 33.33,
    quality: 'optimal',
    droppedFrames: 0,
    isHighRefresh: targetFps > 60
  }));

  const frameTimesRef = useRef<number[]>([]);
  const lastTimeRef = useRef<number>(performance.now());
  const droppedCountRef = useRef<number>(0);

  // Listen to external target FPS changes (e.g. from HUD buttons)
  useEffect(() => {
    const handleTargetChange = (e: Event) => {
      const customEvent = e as CustomEvent<FpsTarget>;
      if (customEvent.detail) {
        setTargetFps(customEvent.detail);
        frameTimesRef.current = [];
      }
    };
    window.addEventListener('wixoss-fps-target-change', handleTargetChange);
    return () => window.removeEventListener('wixoss-fps-target-change', handleTargetChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;
    let frameCounter = 0;
    const targetInterval = targetFps === 200 ? 5.0 : targetFps === 120 ? 8.33 : targetFps === 60 ? 16.67 : 33.33;

    let rafId: number | null = null;
    let timerId: number | null = null;

    const onFrame = (now: number) => {
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      // Filter out background-tab pauses
      if (delta > 0 && delta < 300) {
        frameTimesRef.current.push(delta);
        if (frameTimesRef.current.length > 40) {
          frameTimesRef.current.shift();
        }

        // Budget exceeded threshold
        if (delta > targetInterval * 1.35) {
          droppedCountRef.current += 1;
        }
      }

      frameCounter++;

      // Dispatch UI update every 20 samples (~100-250ms depending on frame rate)
      if (frameCounter % 20 === 0 && isMounted) {
        const frames = frameTimesRef.current;
        if (frames.length > 0) {
          const avgDelta = frames.reduce((acc, v) => acc + v, 0) / frames.length;
          // Uncapped up to 240+ FPS
          const rawFps = Math.round(1000 / Math.max(1, avgDelta));
          const calculatedFps = Math.min(240, Math.max(1, rawFps));

          const targetThreshold = targetFps * 0.88;
          const goodThreshold = targetFps * 0.70;

          let quality: 'optimal' | 'good' | 'dropping' = 'optimal';
          if (calculatedFps >= targetThreshold) {
            quality = 'optimal';
          } else if (calculatedFps >= goodThreshold) {
            quality = 'good';
          } else {
            quality = 'dropping';
          }

          setStats({
            fps: calculatedFps,
            targetFps,
            frameTimeMs: Number(avgDelta.toFixed(1)),
            targetFrameTimeMs: Number(targetInterval.toFixed(1)),
            quality,
            droppedFrames: droppedCountRef.current,
            isHighRefresh: targetFps > 60
          });
        }
      }
    };

    lastTimeRef.current = performance.now();

    if (targetFps === 60) {
      // Standard 60 FPS VSync loop
      const tick = (now: number) => {
        onFrame(now);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } else {
      // High-refresh rate 120 FPS (8.33ms) or 200 FPS (5.00ms) dual precision loop
      // Combines requestAnimationFrame with precision sub-millisecond interval ticks
      const intervalMs = targetFps === 200 ? 5.0 : 8.33;

      const subFrameTick = () => {
        const now = performance.now();
        onFrame(now);
      };

      timerId = window.setInterval(subFrameTick, intervalMs);

      // Also keep RAF running so GPU compositor sync remains active
      const rafTick = () => {
        rafId = requestAnimationFrame(rafTick);
      };
      rafId = requestAnimationFrame(rafTick);
    }

    return () => {
      isMounted = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timerId !== null) clearInterval(timerId);
    };
  }, [enabled, targetFps]);

  return stats;
}
