import React, { useRef, useState } from 'react';
import { sound } from '../utils/sound';

interface DraggableTokenProps {
  id: string;
  children: React.ReactNode;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onDropOnZone: (zoneName: string) => void;
  /** 拖拽经过 dropZone 时实时通知父级（实现垃圾桶张盖晃动、奶蛙实时张嘴等） */
  onHoverZoneChange?: (zoneName: string | null) => void;
  /** 拖拽松手时通知拖动距离与落点（用于撕贴纸、甩飞弹窗等） */
  onRelease?: (info: { distance: number; dx: number; dy: number; zone: string | null }) => void;
  /** 真·无痕伪装模式：常态保持与普通 UI/文本 100% 一致（无抓手光标、无选中框提示），拖起后才浮现纸片感 */
  stealth?: boolean;
  /** 仅允许点击不冒泡到父容器（如嵌套在可点击广告条里的星星） */
  stopClickPropagation?: boolean;
  className?: string;
  disabled?: boolean;
}

export const DraggableToken: React.FC<DraggableTokenProps> = ({
  id,
  children,
  selectedId,
  onSelect,
  onDropOnZone,
  onHoverZoneChange,
  onRelease,
  stealth = false,
  stopClickPropagation = false,
  className = '',
  disabled = false,
}) => {
  const [dragging, setDragging] = useState(false);
  const [delta, setDelta] = useState({ x: 0, y: 0 });
  const startRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const lastZoneRef = useRef<string | null>(null);
  const elRef = useRef<HTMLDivElement>(null);

  const isSelected = selectedId === id;

  const probeZone = (clientX: number, clientY: number): string | null => {
    const selfEl = elRef.current;
    if (selfEl) selfEl.style.pointerEvents = 'none';
    const hitEl = document.elementFromPoint(clientX, clientY);
    if (selfEl) selfEl.style.pointerEvents = '';
    const dropZone = hitEl?.closest('[data-drop-zone]') as HTMLElement | null;
    return dropZone?.dataset.dropZone || null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startRef.current = { x: e.clientX, y: e.clientY, moved: false };
    lastZoneRef.current = null;
    setDelta({ x: 0, y: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current || disabled) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    if (!startRef.current.moved && Math.hypot(dx, dy) > 6) {
      startRef.current.moved = true;
      setDragging(true);
      sound.pop();
      onSelect(id);
    }
    if (startRef.current.moved) {
      setDelta({ x: dx, y: dy });
      if (onHoverZoneChange) {
        const z = probeZone(e.clientX, e.clientY);
        if (z !== lastZoneRef.current) {
          lastZoneRef.current = z;
          onHoverZoneChange(z);
        }
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    const dist = Math.hypot(dx, dy);
    const wasDrag = startRef.current.moved;
    startRef.current = null;

    if (wasDrag) {
      const zoneName = probeZone(e.clientX, e.clientY);
      setDragging(false);
      setDelta({ x: 0, y: 0 });
      if (lastZoneRef.current !== null) {
        lastZoneRef.current = null;
        onHoverZoneChange?.(null);
      }
      if (zoneName) {
        onSelect(null);
        onDropOnZone(zoneName);
      }
      onRelease?.({ distance: dist, dx, dy, zone: zoneName });
    } else {
      sound.pop();
      onSelect(isSelected ? null : id);
    }
  };

  const tilt = dragging ? Math.max(-10, Math.min(10, delta.x * 0.06)) : 0;

  return (
    <div
      ref={elRef}
      onClick={(e) => {
        if (stopClickPropagation) e.stopPropagation();
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startRef.current = null;
        lastZoneRef.current = null;
        onHoverZoneChange?.(null);
        setDragging(false);
        setDelta({ x: 0, y: 0 });
      }}
      style={{
        touchAction: 'none',
        transform: dragging
          ? `translate3d(${delta.x}px, ${delta.y}px, 0) scale(1.08) rotate(${tilt}deg)`
          : undefined,
        zIndex: dragging ? 70 : isSelected ? 30 : 10,
      }}
      className={`relative inline-flex select-none transition-shadow ${
        stealth
          ? dragging
            ? 'cursor-grabbing rounded-lg shadow-lg bg-white/95 ring-1 ring-amber-300/80'
            : isSelected
              ? 'cursor-default rounded-md ring-2 ring-amber-400/90 bg-amber-50/70'
              : 'cursor-default'
          : `cursor-grab active:cursor-grabbing rounded-xl ${
              isSelected && !dragging ? 'ring-2 ring-amber-400 ring-offset-2' : ''
            }`
      } ${className}`}
    >
      {children}
    </div>
  );
};
