import { useCallback, useEffect, useRef } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Pulls an element gently toward the cursor while hovered, then springs back.
 * Writes transforms straight to the node (no re-renders) via rAF.
 */
export function useMagnetic({ strength = 0.35, max = 10 } = {}) {
  const ref = useRef(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onMouseMove = useCallback(
    (event) => {
      const node = ref.current;
      if (!node || prefersReducedMotion()) return;

      const rect = node.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const x = Math.max(-max, Math.min(max, dx * strength));
      const y = Math.max(-max, Math.min(max, dy * strength));

      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        node.style.transition = 'transform 0.15s var(--ease-smooth)';
        node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    },
    [strength, max]
  );

  const onMouseLeave = useCallback(() => {
    const node = ref.current;
    if (!node) return;

    cancelAnimationFrame(frame.current);
    node.style.transition = 'transform 0.6s var(--ease-spring)';
    node.style.transform = 'translate3d(0, 0, 0)';
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}
