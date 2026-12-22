import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';

export const MIN_SCALE = 0.25;
export const MAX_SCALE = 3;

export type CanvasView = { scale: number; x: number; y: number };

export const INITIAL_VIEW: CanvasView = { scale: 1, x: 0, y: 0 };

export function clampScale(scale: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

/** Scale the view by `factor` around the canvas point (px, py), keeping that point fixed. */
export function zoomAt(view: CanvasView, factor: number, px: number, py: number): CanvasView {
  const scale = clampScale(view.scale * factor);
  const ratio = scale / view.scale;
  return { scale, x: px - (px - view.x) * ratio, y: py - (py - view.y) * ratio };
}

const DRAG_THRESHOLD = 3;

export function Canvas({
  children,
  onBackgroundClick,
}: {
  children: ReactNode;
  onBackgroundClick?: () => void;
}) {
  const [view, setView] = useState<CanvasView>(INITIAL_VIEW);
  // CSS zoom divides the percentage-resolved width by the zoom factor, which reflowed/wrapped
  // the cards when zooming in. Pinning the stage width to the unzoomed canvas width keeps the
  // same layout at every zoom level.
  const [stageWidth, setStageWidth] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; startX: number; startY: number; viewX: number; viewY: number } | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setStageWidth(el.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // React attaches wheel listeners passively, so zoom needs a native non-passive listener.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.0015);
      setView(v => zoomAt(v, factor, e.clientX - rect.left, e.clientY - rect.top));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const zoomCenter = (factor: number) => {
    const rect = ref.current?.getBoundingClientRect();
    setView(v => zoomAt(v, factor, (rect?.width ?? 0) / 2, (rect?.height ?? 0) / 2));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // Card action menus and canvas controls handle their own pointer events.
    if ((e.target as Element).closest('.ui')) return;
    drag.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, viewX: view.x, viewY: view.y };
    moved.current = false;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!moved.current && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      moved.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (moved.current) setView(v => ({ ...v, x: d.viewX + dx, y: d.viewY + dy }));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== e.pointerId) return;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      ref={ref}
      className="canvas"
      onClick={() => onBackgroundClick?.()}
      onClickCapture={e => {
        // A pan gesture ends with a click; don't select/deselect cards after dragging.
        if (moved.current) {
          moved.current = false;
          e.stopPropagation();
          e.preventDefault();
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDragStart={e => e.preventDefault()}
    >
      <div className="canvas__pan" style={{ transform: `translate(${view.x}px, ${view.y}px)` }}>
        {/* CSS `zoom` re-lays out and re-rasterizes cards at the target scale; `transform: scale()`
            only stretched the cached 1x bitmap, which made the text blurry. */}
        <div className="canvas__stage" style={{ zoom: view.scale, width: stageWidth ?? undefined }}>
          {children}
        </div>
      </div>
      <div className="canvas__controls ui" onClick={e => e.stopPropagation()}>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-7"
          aria-label="Zoom out"
          title="Zoom out"
          onClick={() => zoomCenter(1 / 1.2)}
        >
          <Minus />
        </Button>
        <span className="canvas__zoom" aria-live="polite">
          {Math.round(view.scale * 100)}%
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-7"
          aria-label="Zoom in"
          title="Zoom in"
          onClick={() => zoomCenter(1.2)}
        >
          <Plus />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-7"
          aria-label="Reset zoom"
          title="Reset zoom"
          onClick={() => setView(INITIAL_VIEW)}
        >
          <RotateCcw />
        </Button>
      </div>
    </div>
  );
}
