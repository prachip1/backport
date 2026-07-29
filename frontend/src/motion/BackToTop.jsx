import React from 'react';
import { useScrollProgress } from './useScrollProgress';

/** Floating scroll-to-top control that fades in once the page has moved. */
export default function BackToTop() {
  const { progress } = useScrollProgress();
  const shown = progress > 0.15;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg shadow-gray-900/20 transition-all duration-500 hover:scale-110 hover:shadow-xl active:scale-95 ${
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
      style={{ transitionTimingFunction: 'var(--ease-spring)' }}
    >
      <span aria-hidden="true" className="text-lg leading-none">↑</span>
    </button>
  );
}
