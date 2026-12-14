import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from 'react';

export function useLauncherDrag() {
  const launcherRef = useRef<HTMLDivElement | null>(null);
  const dragMovedRef = useRef(false);
  const stopDragRef = useRef<(() => void) | null>(null);

  const [anchorPosition, setAnchorPosition] = useState<{ x: number; y: number } | null>(null);

  function beginLauncherDrag(startX: number, startY: number) {
    if (!launcherRef.current) return;

    stopDragRef.current?.();
    const { left, top, width, height } = launcherRef.current.getBoundingClientRect();
    dragMovedRef.current = false;

    const onPointerMove = (moveEvent: MouseEvent | TouchEvent) => {
      if ('touches' in moveEvent) {
        moveEvent.preventDefault();
      }
      const point = 'touches' in moveEvent ? moveEvent.touches[0] : moveEvent;
      if (!point) return;

      const dx = point.clientX - startX;
      const dy = point.clientY - startY;
      if (Math.abs(dx) + Math.abs(dy) > 4) {
        dragMovedRef.current = true;
      }

      const maxX = window.innerWidth - width - 8;
      const maxY = window.innerHeight - height - 8;
      const nextX = Math.max(8, Math.min(maxX, left + dx));
      const nextY = Math.max(8, Math.min(maxY, top + dy));
      setAnchorPosition({ x: nextX, y: nextY });
    };

    const onPointerUp = () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      window.removeEventListener('touchcancel', onPointerUp);
      stopDragRef.current = null;
    };

    stopDragRef.current = onPointerUp;
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);
    window.addEventListener('touchcancel', onPointerUp);
  }

  function handleLauncherMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    beginLauncherDrag(event.clientX, event.clientY);
  }

  function handleLauncherTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    if (!touch) return;
    beginLauncherDrag(touch.clientX, touch.clientY);
  }

  useEffect(() => () => stopDragRef.current?.(), []);

  useEffect(() => {
    if (!anchorPosition || !launcherRef.current) return;

    const onResize = () => {
      if (!launcherRef.current) return;
      const rect = launcherRef.current.getBoundingClientRect();
      const maxX = window.innerWidth - rect.width - 8;
      const maxY = window.innerHeight - rect.height - 8;
      setAnchorPosition((prev) => {
        if (!prev) return prev;
        const clampedX = Math.max(8, Math.min(maxX, prev.x));
        const clampedY = Math.max(8, Math.min(maxY, prev.y));
        if (clampedX === prev.x && clampedY === prev.y) return prev;
        return { x: clampedX, y: clampedY };
      });
    };

    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
    };
  }, [anchorPosition]);

  function consumeDragClick() {
    const moved = dragMovedRef.current;
    dragMovedRef.current = false;
    return moved;
  }

  return {
    anchorPosition,
    consumeDragClick,
    handleLauncherMouseDown,
    handleLauncherTouchStart,
    launcherRef,
  };
}
