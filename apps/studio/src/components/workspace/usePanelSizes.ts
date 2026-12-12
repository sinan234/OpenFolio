import { useEffect, useRef, useState, type PointerEvent } from 'react';

type Side = 'left' | 'right';
const LEFT_MIN = 210;
const RIGHT_MIN = 260;
const CENTER_MIN = 360;
const LEFT_MAX = 520;
const RIGHT_MAX = 560;
const STORAGE = 'openfolio.panels.v1';
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function usePanelSizes() {
  const workspace = useRef<HTMLDivElement>(null);
  const dragging = useRef<Side | null>(null);
  const [sizes, setSizes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) || '{}');
      return { left: clamp(Number(saved.left) || 258, LEFT_MIN, LEFT_MAX), right: clamp(Number(saved.right) || 298, RIGHT_MIN, RIGHT_MAX) };
    } catch { return { left: 258, right: 298 }; }
  });

  useEffect(() => { localStorage.setItem(STORAGE, JSON.stringify(sizes)); }, [sizes]);

  const resize = (side: Side, value: number) => {
    const rect = workspace.current?.getBoundingClientRect();
    if (!rect) return;
    const narrow = window.matchMedia('(max-width: 900px)').matches;
    setSizes(current => {
      if (side === 'left') return { ...current, left: clamp(value, LEFT_MIN, Math.min(LEFT_MAX, rect.width - (narrow ? 0 : current.right + 12) - CENTER_MIN)) };
      return { ...current, right: clamp(value, RIGHT_MIN, Math.min(RIGHT_MAX, rect.width - current.left - 12 - CENTER_MIN)) };
    });
  };
  const pointerDown = (side: Side, event: PointerEvent<HTMLDivElement>) => {
    dragging.current = side;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = workspace.current?.getBoundingClientRect();
    if (!rect || !dragging.current) return;
    resize(dragging.current, dragging.current === 'left' ? event.clientX - rect.left : rect.right - event.clientX);
  };
  const pointerUp = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const keyDown = (side: Side, event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 16 : -16;
    resize(side, sizes[side] + (side === 'left' ? delta : -delta));
  };

  return { workspace, sizes, pointerDown, pointerMove, pointerUp, keyDown, dragging };
}
