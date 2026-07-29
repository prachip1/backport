import { useCallback, useEffect, useRef } from 'react';

/**
 * Tracks the cursor inside an element as `--mx` / `--my` CSS variables so the
 * `.spotlight` class can paint a soft glow that follows the pointer.
 */
export function useSpotlight() {
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onMouseMove = useCallback((event) => {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      node.style.setProperty('--mx', `${x}px`);
      node.style.setProperty('--my', `${y}px`);
    });
  }, []);

  return { onMouseMove };
}
