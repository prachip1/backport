import React from 'react';
import { useReveal } from './useReveal';

/**
 * Wraps children in a scroll-triggered fade/slide/blur reveal.
 * `delay` (ms) staggers siblings; `as` picks the rendered element.
 */
export default function Reveal({
  as: Tag = 'div',
  delay = 0,
  className = '',
  threshold,
  rootMargin,
  style,
  children,
  ...rest
}) {
  const [ref, visible] = useReveal({ threshold, rootMargin });

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'reveal-in' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
