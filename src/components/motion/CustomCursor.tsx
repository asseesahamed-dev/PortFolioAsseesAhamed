import { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';

export function CustomCursor() {
  const reducedMotion = useReducedMotionPreference();
  const [enabled, setEnabled] = useState(false);
  const [hoveredText, setHoveredText] = useState<string | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let frameId = 0;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const interactiveEl = target?.closest('a, button, [data-cursor]');
      setIsInteractive(Boolean(interactiveEl));
      const label = interactiveEl?.getAttribute('data-cursor') ?? null;
      setHoveredText(label);
    };

    const handleScroll = () => {
      setHoveredText(null);
      setIsInteractive(false);
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      frameId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    frameId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(frameId);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[110]" aria-hidden="true">
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-orange-500"
      />
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,margin,border-color,background-color] duration-200 ${
          hoveredText
            ? 'border-orange-500 bg-orange-500/90 text-white shadow-ember'
            : isInteractive
              ? '-ml-6 -mt-6 h-12 w-12 border-orange-500 bg-orange-500/10'
              : '-ml-5 -mt-5 h-10 w-10 border-ink/25 bg-transparent'
        }`}
        style={hoveredText ? { width: 84, height: 84, marginLeft: -42, marginTop: -42 } : undefined}
      >
        {hoveredText && (
          <span className="font-mono text-[10px] font-medium uppercase tracking-widest">
            {hoveredText}
          </span>
        )}
      </div>
    </div>
  );
}
