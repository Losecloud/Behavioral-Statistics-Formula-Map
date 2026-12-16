import React, { useLayoutEffect, useRef, useState } from 'react';
import { MathView } from './MathView';

interface AdaptiveMathViewProps {
  math: string;
  block?: boolean;
  className?: string;
  maxScale?: number;
  minScale?: number;
}

export const AdaptiveMathView: React.FC<AdaptiveMathViewProps> = ({
  math,
  block = false,
  className = '',
  maxScale = 1.0,
  minScale = 0.5,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);

  useLayoutEffect(() => {
    const updateScale = () => {
      if (!containerRef.current || !contentRef.current) return;
      const containerWidth = containerRef.current.clientWidth;
      if (containerWidth <= 0) return;

      // Temporarily clear inline transform to get natural measurement
      contentRef.current.style.transform = 'none';
      const contentWidth = contentRef.current.scrollWidth;

      if (contentWidth > 0) {
        if (contentWidth > containerWidth) {
          // Calculate scale ratio with a 4px safety buffer
          const targetScale = Math.max(minScale, Math.min(maxScale, (containerWidth - 4) / contentWidth));
          setScale(targetScale);
          contentRef.current.style.transform = `scale(${targetScale})`;
        } else {
          setScale(1);
          contentRef.current.style.transform = 'none';
        }
      }
    };

    updateScale();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      ro = new ResizeObserver(() => {
        updateScale();
      });
      ro.observe(containerRef.current);
    }

    return () => {
      if (ro) ro.disconnect();
    };
  }, [math, maxScale, minScale]);

  return (
    <div
      ref={containerRef}
      className="c5"
    >
      <div
        ref={contentRef}
        style={{
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'center center',
          whiteSpace: 'nowrap',
          transition: 'transform 0.15s ease-out',
        }}
        className="c6"
      >
        <MathView math={math} block={block} className={className} />
      </div>
    </div>
  );
};
