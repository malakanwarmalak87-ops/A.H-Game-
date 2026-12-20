import React, { useRef, useState } from 'react';
import { AdvisorProfile, DecreeCard } from '../game/types';
import { ADVISORS } from '../game/deck';
import { PortraitImage } from './PortraitImage';

interface DecreeCardViewProps {
  card: DecreeCard;
  activeChoice: 'left' | 'right' | null;
  exitingDirection: 'left' | 'right' | null;
  onDragSideChange: (side: 'left' | 'right' | null) => void;
  onCommitChoice: (side: 'left' | 'right') => void;
  disabled?: boolean;
}

const SWIPE_THRESHOLD = 95;

export function DecreeCardView({
  card,
  activeChoice,
  exitingDirection,
  onDragSideChange,
  onCommitChoice,
  disabled = false,
}: DecreeCardViewProps) {
  const advisor: AdvisorProfile = ADVISORS[card.advisor];
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastSideRef = useRef<'left' | 'right' | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || exitingDirection) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || disabled || exitingDirection) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = (e.clientY - dragStartRef.current.y) * 0.25;
    setDragOffset({ x: dx, y: dy });

    const side: 'left' | 'right' | null =
      dx < -28 ? 'left' : dx > 28 ? 'right' : null;
    if (side !== lastSideRef.current) {
      lastSideRef.current = side;
      onDragSideChange(side);
    }
  };

  const handlePointerEnd = () => {
    if (!dragStartRef.current) return;
    const finalX = dragOffset.x;
    dragStartRef.current = null;
    setIsDragging(false);

    if (finalX <= -SWIPE_THRESHOLD) {
      onCommitChoice('left');
    } else if (finalX >= SWIPE_THRESHOLD) {
      onCommitChoice('right');
    } else {
      setDragOffset({ x: 0, y: 0 });
      lastSideRef.current = null;
      onDragSideChange(null);
    }
  };

  const previewSide =
    exitingDirection ??
    (dragOffset.x < -28 ? 'left' : dragOffset.x > 28 ? 'right' : activeChoice);

  const stampOpacity = exitingDirection
    ? 1
    : Math.min(1, Math.max(0, (Math.abs(dragOffset.x) - 18) / 70));

  const effectiveTilt = exitingDirection
    ? exitingDirection === 'left'
      ? -18
      : 18
    : dragOffset.x * 0.045 + (activeChoice === 'left' ? -2.2 : activeChoice === 'right' ? 2.2 : 0);

  const effectiveX = exitingDirection
    ? exitingDirection === 'left'
      ? -520
      : 520
    : dragOffset.x + (activeChoice === 'left' ? -14 : activeChoice === 'right' ? 14 : 0);

  const effectiveY = exitingDirection ? 36 : dragOffset.y;

  const transformStyle: React.CSSProperties = {
    transform: `translate3d(${effectiveX}px, ${effectiveY}px, 0) rotate(${effectiveTilt}deg)`,
    opacity: exitingDirection ? 0 : 1,
    transition: isDragging
      ? 'none'
      : exitingDirection
        ? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out'
        : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
  };

  return (
    <div className="relative w-full max-w-[390px] sm:max-w-[420px] mx-auto select-none touch-none">
      {/* Subtle waiting card deck underneath */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-2xl bg-[#cfc3a6]/30 border border-[#d4a349]/20 translate-y-2.5 scale-[0.96] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-2xl bg-[#e3d7bd]/45 border border-[#d4a349]/30 translate-y-1.5 scale-[0.98] pointer-events-none"
      />

      {/* Active decree card */}
      <div
        key={card.id}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={transformStyle}
        className={`relative parchment-surface rounded-2xl border border-[#b89a5b]/70 shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden animate-card-enter ${
          disabled ? 'pointer-events-none' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Top subtle gold ornament strip */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2.5 border-b border-[#b89a5b]/25">
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-[#1e2430] truncate leading-tight">
              {advisor.name}
            </p>
            <p className="text-xs text-[#5b6270] truncate leading-tight mt-0.5">
              {advisor.role}
            </p>
          </div>
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0 border border-black/15"
            style={{ backgroundColor: advisor.accentHex }}
            aria-hidden="true"
          />
        </div>

        {/* Portrait area */}
        <div className="relative px-5 pt-4">
          <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#8c7442]/50 bg-slate-900 shadow-inner">
            <PortraitImage advisor={card.advisor} className="w-full h-full" />
            <div
              className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {/* Directional decision stamp */}
            {previewSide && (
              <div
                style={{ opacity: activeChoice && !isDragging && !exitingDirection ? 0.92 : stampOpacity }}
                className={`absolute top-3 ${
                  previewSide === 'left' ? 'left-3' : 'right-3'
                } px-3 py-1 rounded-md border-2 bg-[#faf5e9]/95 font-display text-xs font-bold tracking-wider uppercase shadow-md animate-seal-stamp ${
                  previewSide === 'left'
                    ? 'border-[#7c352f] text-[#7c352f]'
                    : 'border-[#1f5e48] text-[#1f5e48]'
                }`}
              >
                {previewSide === 'left' ? card.left.stamp : card.right.stamp}
              </div>
            )}
          </div>
        </div>

        {/* Decree title and narrative prose */}
        <div className="px-5 pt-4 pb-5 text-center">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#1d222c] tracking-tight mb-2 [text-wrap:balance]">
            {card.title}
          </h2>
          <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#2e3645] max-w-[38ch] mx-auto">
            {card.prompt}
          </p>
        </div>

        {/* Subtle interactive edge hints on hover/focus */}
        <div className="px-5 pb-3.5 flex items-center justify-between text-[11px] font-medium text-[#6c6452]">
          <span
            className={`transition-opacity duration-150 ${
              previewSide === 'left' ? 'opacity-100 text-[#7c352f] font-semibold' : 'opacity-65'
            }`}
          >
            ← {card.left.stamp}
          </span>
          <span className="opacity-50 hidden sm:inline">Drag or press arrows</span>
          <span
            className={`transition-opacity duration-150 ${
              previewSide === 'right' ? 'opacity-100 text-[#1f5e48] font-semibold' : 'opacity-65'
            }`}
          >
            {card.right.stamp} →
          </span>
        </div>
      </div>
    </div>
  );
}
