import React, { useState, useRef } from 'react';
import { WixossCard } from '../types/wixoss';
import { CARD_BACK_IMAGE, getCardArtPlaceholder, getWikiCardImageUrl } from '../data/wixossSets';
import { Sparkles, Flame, Zap } from 'lucide-react';
import { playSound } from '../utils/audio';
import { getStoredHoloEnabled } from '../utils/holoAnimationManager';
import { getStored3DAnimationsEnabled, ANIMATIONS_CHANGED_EVENT } from '../utils/animationAccessibilityManager';

interface HoloCardProps {
  card: WixossCard;
  isFlipped?: boolean;
  onFlip?: () => void;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showQuantity?: number;
  highlightRarity?: boolean;
  interactiveFlip?: boolean;
  showFlipHint?: boolean;
  disableAnimations?: boolean;
}

export const HoloCard: React.FC<HoloCardProps> = ({
  card,
  isFlipped = true,
  onFlip,
  onClick,
  size = 'md',
  showQuantity,
  highlightRarity = false,
  interactiveFlip = false,
  showFlipHint = false,
  disableAnimations
}) => {
  const [internalFlipped, setInternalFlipped] = useState<boolean>(isFlipped);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const cardInnerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const backGlareRef = useRef<HTMLDivElement>(null);

  // 60 FPS frame interpolation state
  const currentRef = useRef({ rX: 0, rY: 0, gX: 50, gY: 50, opacity: 0 });
  const targetRef = useRef({ rX: 0, rY: 0, gX: 50, gY: 50, opacity: 0 });
  const rafIdRef = useRef<number | null>(null);

  // Sync internal state when external isFlipped changes
  React.useEffect(() => {
    setInternalFlipped(isFlipped);
  }, [isFlipped]);

  const currentFlipped = isFlipped !== undefined ? isFlipped : internalFlipped;
  const [isHoloActive, setIsHoloActive] = useState<boolean>(() => getStoredHoloEnabled());
  const [is3DAnimActive, setIs3DAnimActive] = useState<boolean>(() => getStored3DAnimationsEnabled());

  const animationsEnabled = disableAnimations !== undefined ? !disableAnimations : is3DAnimActive;

  React.useEffect(() => {
    const handleHoloChange = (e: Event) => {
      const customEvent = e as CustomEvent<boolean | string>;
      if (typeof customEvent.detail === 'boolean') {
        setIsHoloActive(customEvent.detail);
      } else if (customEvent.detail === 'off') {
        setIsHoloActive(false);
      } else {
        setIsHoloActive(getStoredHoloEnabled());
      }
    };
    const handleAnimChange = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      setIs3DAnimActive(typeof customEvent.detail === 'boolean' ? customEvent.detail : getStored3DAnimationsEnabled());
    };

    window.addEventListener('wixoss-holo-enabled-change', handleHoloChange);
    window.addEventListener('wixoss-holo-speed-change', handleHoloChange);
    window.addEventListener(ANIMATIONS_CHANGED_EVENT, handleAnimChange);
    return () => {
      window.removeEventListener('wixoss-holo-enabled-change', handleHoloChange);
      window.removeEventListener('wixoss-holo-speed-change', handleHoloChange);
      window.removeEventListener(ANIMATIONS_CHANGED_EVENT, handleAnimChange);
    };
  }, []);

  // 60 / 120 / 200 FPS high-refresh rate interpolation loop
  const lastTickTimeRef = useRef<number>(performance.now());
  const startHighRefreshLoop = () => {
    if (rafIdRef.current !== null) return;
    lastTickTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTickTimeRef.current) / 1000));
      lastTickTimeRef.current = now;

      // Delta-time based spring dampening (exponential decay)
      // Produces mathematically consistent easing across 60 FPS, 120 FPS (8.3ms), and 200 FPS (5.0ms)
      const alpha = 1 - Math.exp(-22 * dt);

      const curr = currentRef.current;
      const targ = targetRef.current;

      curr.rX += (targ.rX - curr.rX) * alpha;
      curr.rY += (targ.rY - curr.rY) * alpha;
      curr.gX += (targ.gX - curr.gX) * alpha;
      curr.gY += (targ.gY - curr.gY) * alpha;
      curr.opacity += (targ.opacity - curr.opacity) * alpha;

      const baseRotation = currentFlipped ? 0 : 180;
      if (cardInnerRef.current) {
        cardInnerRef.current.style.transform = `rotateX(${curr.rX.toFixed(2)}deg) rotateY(${(baseRotation + curr.rY).toFixed(2)}deg) translate3d(0,0,0)`;
      }
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle at ${curr.gX.toFixed(1)}% ${curr.gY.toFixed(1)}%, rgba(255,255,255,0.85) 0%, rgba(255,0,128,0.4) 30%, rgba(0,255,255,0.3) 60%, transparent 80%)`;
        glareRef.current.style.opacity = `${Math.max(0, curr.opacity).toFixed(2)}`;
      }
      if (backGlareRef.current) {
        backGlareRef.current.style.background = `radial-gradient(circle at ${curr.gX.toFixed(1)}% ${curr.gY.toFixed(1)}%, rgba(255,255,255,0.7) 0%, rgba(251,191,36,0.35) 35%, transparent 70%)`;
        backGlareRef.current.style.opacity = `${Math.max(0, curr.opacity * 0.75).toFixed(2)}`;
      }

      const isMoving =
        Math.abs(targ.rX - curr.rX) > 0.03 ||
        Math.abs(targ.rY - curr.rY) > 0.03 ||
        Math.abs(targ.opacity - curr.opacity) > 0.01;

      if (isMoving) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  };

  React.useEffect(() => {
    const baseRotation = currentFlipped ? 0 : 180;
    if (cardInnerRef.current && !isHovered) {
      cardInnerRef.current.style.transform = `rotateX(0deg) rotateY(${baseRotation}deg) translate3d(0,0,0)`;
    }
  }, [currentFlipped, isHovered]);

  React.useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    targetRef.current = {
      rX: ((y - centerY) / centerY) * -12,
      rY: ((x - centerX) / centerX) * 12,
      gX: (x / rect.width) * 100,
      gY: (y / rect.height) * 100,
      opacity: 0.65
    };

    startHighRefreshLoop();
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    targetRef.current = { rX: 0, rY: 0, gX: 50, gY: 50, opacity: 0 };
    startHighRefreshLoop();
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (interactiveFlip) {
      e.stopPropagation();
      const nextFlipped = !currentFlipped;
      setInternalFlipped(nextFlipped);
      playSound.cardFlip();
      if (onFlip) onFlip();
    } else if (!currentFlipped && onFlip) {
      e.stopPropagation();
      onFlip();
    } else if (onClick) {
      onClick();
    }
  };

  // Size mapping
  const sizeClasses = {
    sm: 'w-32 h-44 text-xs',
    md: 'w-48 h-68 text-xs',
    lg: 'w-64 h-92 text-sm'
  }[size];

  // Color theme mapping for frame
  const colorStyles: Record<string, { border: string; bg: string; text: string; glow: string; badgeBg: string }> = {
    White: {
      border: 'border-slate-200 shadow-slate-300/40',
      bg: 'from-slate-100 via-white to-slate-200',
      text: 'text-slate-900',
      glow: 'shadow-[0_0_15px_rgba(255,255,255,0.6)]',
      badgeBg: 'bg-slate-200 text-slate-800'
    },
    Red: {
      border: 'border-red-600 shadow-red-500/40',
      bg: 'from-red-900 via-rose-950 to-red-950',
      text: 'text-red-100',
      glow: 'shadow-[0_0_15px_rgba(239,68,68,0.6)]',
      badgeBg: 'bg-red-600 text-white'
    },
    Blue: {
      border: 'border-blue-500 shadow-blue-500/40',
      bg: 'from-blue-900 via-indigo-950 to-cyan-950',
      text: 'text-blue-100',
      glow: 'shadow-[0_0_15px_rgba(59,130,246,0.6)]',
      badgeBg: 'bg-blue-600 text-white'
    },
    Green: {
      border: 'border-emerald-500 shadow-emerald-500/40',
      bg: 'from-emerald-900 via-teal-950 to-green-950',
      text: 'text-emerald-100',
      glow: 'shadow-[0_0_15px_rgba(16,185,129,0.6)]',
      badgeBg: 'bg-emerald-600 text-white'
    },
    Black: {
      border: 'border-purple-600 shadow-purple-600/40',
      bg: 'from-purple-950 via-slate-950 to-zinc-950',
      text: 'text-purple-100',
      glow: 'shadow-[0_0_15px_rgba(147,51,234,0.6)]',
      badgeBg: 'bg-purple-900 text-purple-100'
    },
    Colorless: {
      border: 'border-amber-400 shadow-amber-400/40',
      bg: 'from-amber-950 via-zinc-900 to-amber-900',
      text: 'text-amber-100',
      glow: 'shadow-[0_0_15px_rgba(251,191,36,0.6)]',
      badgeBg: 'bg-amber-600 text-amber-100'
    },
    'White/Red': {
      border: 'border-rose-400 shadow-rose-500/40',
      bg: 'from-slate-100 via-rose-950 to-red-950',
      text: 'text-rose-100',
      glow: 'shadow-[0_0_15px_rgba(244,63,94,0.6)]',
      badgeBg: 'bg-gradient-to-r from-slate-200 to-rose-600 text-slate-950 font-bold'
    },
    'White/Blue': {
      border: 'border-cyan-400 shadow-cyan-500/40',
      bg: 'from-slate-100 via-sky-950 to-blue-950',
      text: 'text-cyan-100',
      glow: 'shadow-[0_0_15px_rgba(56,189,248,0.6)]',
      badgeBg: 'bg-gradient-to-r from-slate-200 to-sky-600 text-slate-950 font-bold'
    },
    'White/Green': {
      border: 'border-emerald-400 shadow-emerald-500/40',
      bg: 'from-slate-100 via-emerald-950 to-green-950',
      text: 'text-emerald-100',
      glow: 'shadow-[0_0_15px_rgba(52,211,153,0.6)]',
      badgeBg: 'bg-gradient-to-r from-slate-200 to-emerald-600 text-slate-950 font-bold'
    },
    'White/Black': {
      border: 'border-purple-300 shadow-purple-400/40',
      bg: 'from-slate-100 via-purple-950 to-zinc-950',
      text: 'text-purple-100',
      glow: 'shadow-[0_0_15px_rgba(192,132,252,0.6)]',
      badgeBg: 'bg-gradient-to-r from-slate-200 to-purple-800 text-white font-bold'
    },
    'Red/White': {
      border: 'border-rose-400 shadow-rose-500/40',
      bg: 'from-red-950 via-rose-900 to-slate-900',
      text: 'text-rose-100',
      glow: 'shadow-[0_0_15px_rgba(244,63,94,0.6)]',
      badgeBg: 'bg-gradient-to-r from-red-600 to-slate-200 text-white font-bold'
    },
    'Red/Blue': {
      border: 'border-indigo-500 shadow-indigo-500/40',
      bg: 'from-red-950 via-purple-950 to-blue-950',
      text: 'text-indigo-100',
      glow: 'shadow-[0_0_15px_rgba(99,102,241,0.6)]',
      badgeBg: 'bg-gradient-to-r from-red-600 to-blue-600 text-white font-bold'
    },
    'Red/Green': {
      border: 'border-amber-500 shadow-amber-500/40',
      bg: 'from-red-950 via-amber-950 to-emerald-950',
      text: 'text-amber-100',
      glow: 'shadow-[0_0_15px_rgba(245,158,11,0.6)]',
      badgeBg: 'bg-gradient-to-r from-red-600 to-emerald-600 text-white font-bold'
    },
    'Red/Black': {
      border: 'border-rose-700 shadow-rose-900/50',
      bg: 'from-red-950 via-zinc-950 to-purple-950',
      text: 'text-rose-200',
      glow: 'shadow-[0_0_15px_rgba(225,29,72,0.6)]',
      badgeBg: 'bg-gradient-to-r from-red-700 to-zinc-900 text-white font-bold'
    },
    'Blue/White': {
      border: 'border-sky-400 shadow-sky-500/40',
      bg: 'from-blue-950 via-sky-900 to-slate-900',
      text: 'text-sky-100',
      glow: 'shadow-[0_0_15px_rgba(56,189,248,0.6)]',
      badgeBg: 'bg-gradient-to-r from-blue-600 to-slate-200 text-white font-bold'
    },
    'Blue/Red': {
      border: 'border-violet-500 shadow-violet-500/40',
      bg: 'from-blue-950 via-purple-950 to-red-950',
      text: 'text-violet-100',
      glow: 'shadow-[0_0_15px_rgba(139,92,246,0.6)]',
      badgeBg: 'bg-gradient-to-r from-blue-600 to-red-600 text-white font-bold'
    },
    'Blue/Green': {
      border: 'border-teal-400 shadow-teal-500/40',
      bg: 'from-blue-950 via-cyan-950 to-emerald-950',
      text: 'text-teal-100',
      glow: 'shadow-[0_0_15px_rgba(20,184,166,0.6)]',
      badgeBg: 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-bold'
    },
    'Blue/Black': {
      border: 'border-indigo-400 shadow-indigo-500/40',
      bg: 'from-blue-950 via-slate-950 to-purple-950',
      text: 'text-indigo-200',
      glow: 'shadow-[0_0_15px_rgba(99,102,241,0.6)]',
      badgeBg: 'bg-gradient-to-r from-blue-600 to-purple-800 text-white font-bold'
    },
    'Green/White': {
      border: 'border-emerald-400 shadow-emerald-500/40',
      bg: 'from-emerald-950 via-teal-900 to-slate-900',
      text: 'text-emerald-100',
      glow: 'shadow-[0_0_15px_rgba(52,211,153,0.6)]',
      badgeBg: 'bg-gradient-to-r from-emerald-600 to-slate-200 text-white font-bold'
    },
    'Green/Red': {
      border: 'border-amber-500 shadow-amber-500/40',
      bg: 'from-emerald-950 via-amber-950 to-red-950',
      text: 'text-amber-100',
      glow: 'shadow-[0_0_15px_rgba(245,158,11,0.6)]',
      badgeBg: 'bg-gradient-to-r from-emerald-600 to-red-600 text-white font-bold'
    },
    'Green/Blue': {
      border: 'border-teal-400 shadow-teal-500/40',
      bg: 'from-emerald-950 via-teal-950 to-blue-950',
      text: 'text-teal-100',
      glow: 'shadow-[0_0_15px_rgba(20,184,166,0.6)]',
      badgeBg: 'bg-gradient-to-r from-emerald-600 to-blue-600 text-white font-bold'
    },
    'Green/Black': {
      border: 'border-emerald-400 shadow-emerald-500/40',
      bg: 'from-emerald-950 via-slate-950 to-purple-950',
      text: 'text-emerald-200',
      glow: 'shadow-[0_0_15px_rgba(16,185,129,0.6)]',
      badgeBg: 'bg-gradient-to-r from-emerald-600 to-purple-800 text-white font-bold'
    },
    'Black/White': {
      border: 'border-purple-400 shadow-purple-500/40',
      bg: 'from-zinc-950 via-purple-950 to-slate-900',
      text: 'text-purple-100',
      glow: 'shadow-[0_0_15px_rgba(168,85,247,0.6)]',
      badgeBg: 'bg-gradient-to-r from-purple-900 to-slate-200 text-white font-bold'
    },
    'Black/Red': {
      border: 'border-rose-600 shadow-rose-700/40',
      bg: 'from-zinc-950 via-purple-950 to-red-950',
      text: 'text-rose-100',
      glow: 'shadow-[0_0_15px_rgba(225,29,72,0.6)]',
      badgeBg: 'bg-gradient-to-r from-purple-950 to-red-700 text-white font-bold'
    },
    'Black/Blue': {
      border: 'border-indigo-500 shadow-indigo-600/40',
      bg: 'from-zinc-950 via-purple-950 to-blue-950',
      text: 'text-indigo-100',
      glow: 'shadow-[0_0_15px_rgba(99,102,241,0.6)]',
      badgeBg: 'bg-gradient-to-r from-purple-950 to-blue-700 text-white font-bold'
    },
    'Black/Green': {
      border: 'border-emerald-500 shadow-emerald-600/40',
      bg: 'from-zinc-950 via-purple-950 to-emerald-950',
      text: 'text-emerald-100',
      glow: 'shadow-[0_0_15px_rgba(16,185,129,0.6)]',
      badgeBg: 'bg-gradient-to-r from-purple-950 to-emerald-700 text-white font-bold'
    }
  };

  const theme = colorStyles[card.color] || colorStyles.White;

  // Rarity color badge
  const rarityBadge: Record<string, { label: string; bg: string }> = {
    C: { label: 'C', bg: 'bg-slate-700 text-slate-200' },
    TK: { label: 'TK', bg: 'bg-teal-700 text-teal-100 font-bold' },
    R: { label: 'R', bg: 'bg-blue-600 text-white' },
    LC: { label: 'LC', bg: 'bg-purple-600 text-white' },
    SR: { label: 'SR', bg: 'bg-amber-500 text-slate-950 font-black' },
    SSR: { label: 'SSR', bg: 'bg-gradient-to-r from-amber-400 via-rose-400 to-fuchsia-500 text-slate-950 font-black shadow-md' },
    LR: { label: 'LR', bg: 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black' },
    SLR: { label: 'SLR', bg: 'bg-gradient-to-r from-fuchsia-400 via-rose-400 to-amber-300 text-slate-950 font-black shadow-lg shadow-fuchsia-500/40 animate-pulse' },
    FAR: { label: 'FAR', bg: 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-300 text-slate-950 font-black shadow-lg shadow-rose-500/40 animate-pulse' },
    'P-ST': { label: 'P-ST', bg: 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-slate-950 font-black shadow-lg shadow-emerald-500/40 ring-1 ring-emerald-300 animate-pulse' },
    ST: { label: 'ST', bg: 'bg-emerald-600 text-white font-bold' },
    PI: { label: 'PI (PIECE)', bg: 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 text-white font-black shadow-md' },
    LRe: { label: 'LRe', bg: 'bg-gradient-to-r from-fuchsia-500 to-rose-600 text-white font-black animate-pulse' },
    UAR: { label: 'UAR', bg: 'bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 text-slate-950 font-black shadow-lg shadow-pink-500/50' },
    SEC: { label: 'SEC', bg: 'bg-gradient-to-r from-yellow-300 via-rose-400 to-indigo-500 text-slate-950 font-black' },
    SCR: { label: 'SCR', bg: 'bg-gradient-to-r from-amber-300 via-rose-400 to-purple-600 text-slate-950 font-black' },
    DiR: { label: 'DiR', bg: 'bg-gradient-to-r from-rose-500 via-red-600 to-amber-500 text-white font-black' },
    UR: { label: 'UR 10th', bg: 'bg-amber-300 text-amber-950 font-black animate-pulse' },
    '???': { label: '???', bg: 'bg-gradient-to-r from-amber-300 via-fuchsia-500 to-cyan-400 text-slate-950 font-black shadow-xl shadow-fuchsia-500/50 ring-2 ring-amber-300 animate-pulse' },
    LRP: { label: 'LRP', bg: 'bg-gradient-to-r from-teal-300 to-indigo-400 text-slate-950 font-black' },
    SRP: { label: 'SRP', bg: 'bg-gradient-to-r from-amber-300 to-red-500 text-slate-950 font-black' }
  };

  const isUltraRareOrHigher = isHoloActive && ['UR', 'SEC', 'SCR', 'UAR', 'DiR', 'LRP', '???'].includes(card.rarity);
  const isSuperRareOrHigher = isHoloActive && (['SR', 'SSR', 'LR', 'SLR', 'FAR', 'P-ST', 'PI', 'LRe', 'SRP', 'UR', 'SEC', 'SCR', 'UAR', 'DiR', 'LRP', '???'].includes(card.rarity) || card.type === 'PIECE');
  const hasHoloShimmer = isHoloActive && (isSuperRareOrHigher || card.isFoil);

  return (
    <div
      ref={cardRef}
      onClick={handleCardClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative cursor-pointer select-none ${animationsEnabled ? 'perspective-1200' : ''} ${sizeClasses} ${
        showFlipHint && animationsEnabled ? 'card-hint-wiggle' : ''
      }`}
    >
      {/* 3D ROTATING CONTAINER */}
      <div
        ref={cardInnerRef}
        className={`w-full h-full relative ${animationsEnabled ? 'preserve-3d will-change-transform' : ''}`}
        style={{
          transform: `rotateX(0deg) rotateY(${currentFlipped ? 0 : 180}deg) translate3d(0,0,0)`,
          transition: !animationsEnabled
            ? 'none'
            : isHovered
            ? 'none'
            : 'transform 0.65s cubic-bezier(0.34, 1.35, 0.64, 1)'
        }}
      >
        {/* CARD FRONT FACE */}
        <div
          className={`absolute inset-0 card-face-front rounded-xl overflow-hidden border-2 shadow-xl bg-gradient-to-b ${theme.bg} ${theme.border} ${
            isUltraRareOrHigher
              ? 'holo-ur-border'
              : isSuperRareOrHigher
              ? 'holo-sr-border'
              : ''
          } ${highlightRarity && isSuperRareOrHigher ? 'scale-[1.01]' : ''}`}
        >
          {/* Rainbow Diffraction Prism Background Layer */}
          {hasHoloShimmer && <div className="holo-rainbow-prism-layer" />}

          {/* Continuous Holographic Shimmer Sweep Light Beams */}
          {isUltraRareOrHigher ? (
            <div className="holo-ur-shimmer-layer" />
          ) : isSuperRareOrHigher ? (
            <div className="holo-shimmer-layer" />
          ) : null}

          {/* Prismatic Constellation Sparkles */}
          {hasHoloShimmer && <div className="holo-foil-sparkles" />}

          {/* Interactive Mouse Tilt Holographic Specular Glare (60 FPS interpolated) */}
          {hasHoloShimmer && (
            <div
              ref={glareRef}
              data-holo-glare="true"
              className="absolute inset-0 pointer-events-none z-20 mix-blend-color-dodge will-change-[opacity,background]"
              style={{
                background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.85) 0%, rgba(255,0,128,0.4) 30%, rgba(0,255,255,0.3) 60%, transparent 80%)`,
                opacity: 0
              }}
            />
          )}

          {/* Serial Number Ribbon if Serial card */}
          {card.isSerial && (
            <div className="absolute top-0 right-0 z-30 bg-gradient-to-l from-amber-400 to-amber-600 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-bl shadow-md border-b border-l border-amber-200">
              {card.serialNumber || 'SERIAL'}
            </div>
          )}

          {/* CARD TOP BAR: Level, Name, Rarity */}
          <div className="relative z-10 p-1.5 flex items-center justify-between border-b border-white/10 bg-slate-950/60 backdrop-blur-sm">
            <div className="flex items-center space-x-1">
              {!['SPELL', 'ARTS', 'PIECE', 'COIN'].includes(card.type) && card.level !== undefined && (
                <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-[10px] shadow">
                  L{card.level}
                </span>
              )}
              <span className={`font-bold tracking-tight truncate max-w-[110px] ${theme.text}`}>
                {card.name}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              {isUltraRareOrHigher && (
                <Sparkles className="w-3 h-3 text-amber-300 animate-spin" />
              )}
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider ${
                  rarityBadge[card.rarity]?.bg || 'bg-slate-700 text-white'
                }`}
              >
                {rarityBadge[card.rarity]?.label || card.rarity}
              </span>
            </div>
          </div>

          {/* CARD ARTWORK CONTAINER */}
          <div className="relative w-full h-[52%] overflow-hidden bg-slate-950">
            <img
              src={getWikiCardImageUrl(card)}
              alt={card.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = getCardArtPlaceholder(card);
              }}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

            {/* CARD TYPE BADGE (LRIG / SIGNI / SPELL / ARTS / PIECE) */}
            <div className="absolute bottom-1 left-1.5 flex items-center space-x-1">
              <span className="px-1.5 py-0.5 bg-slate-900/80 backdrop-blur border border-white/20 text-[9px] text-amber-300 rounded font-semibold">
                {card.type}
              </span>
              {card.signiClass && (
                <span className="px-1.5 py-0.5 bg-slate-900/80 backdrop-blur border border-white/20 text-[9px] text-cyan-300 rounded font-semibold">
                  {card.signiClass}
                </span>
              )}
            </div>

            {/* POWER BADGE (if SIGNI) */}
            {card.power !== undefined && (
              <div className="absolute bottom-1 right-1.5 px-1.5 py-0.5 bg-red-950/90 border border-red-500 text-red-200 text-[10px] font-black rounded flex items-center space-x-0.5 shadow">
                <Flame className="w-3 h-3 text-red-400" />
                <span>{card.power}</span>
              </div>
            )}
          </div>

          {/* CARD TEXT / ABILITY BOX */}
          <div className="p-1.5 text-[9.5px] leading-tight space-y-1 bg-slate-950/80 text-slate-200 h-[38%] overflow-hidden flex flex-col justify-between">
            {card.ability && card.ability !== '-' ? (
              <p className="line-clamp-3 text-slate-300 font-sans">{card.ability}</p>
            ) : card.flavorText ? (
              <p className="line-clamp-3 text-slate-400/90 italic font-serif text-[9px]">"{card.flavorText}"</p>
            ) : (
              <p className="text-slate-500 italic">No ability</p>
            )}

            {/* LIFE BURST SECTION */}
            {card.lifeBurst && (
              <div className="mt-0.5 pt-0.5 border-t border-amber-500/30 flex items-start space-x-1 text-amber-300 text-[8.5px]">
                <Zap className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1 italic">{card.lifeBurst}</span>
              </div>
            )}

            {/* CARD FOOTER: Code & Rarity */}
            <div className="pt-0.5 flex items-center justify-between border-t border-white/10 text-[8px] text-slate-400">
              <span className="font-mono">{card.code}</span>
              <span className="text-amber-300 font-semibold">{card.rarity}</span>
            </div>
          </div>
        </div>

        {/* CARD BACK FACE */}
        <div className="absolute inset-0 card-face-back rounded-xl overflow-hidden border-2 border-amber-500/60 shadow-2xl bg-gradient-to-br from-slate-950 via-purple-950/40 to-slate-950 group flex flex-col items-center justify-center">
          <img
            src={CARD_BACK_IMAGE}
            alt="WIXOSS Card Back"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Authentic WIXOSS Card Back Sigil Pattern */}
          <div className="relative z-10 flex flex-col items-center justify-center p-4 text-center pointer-events-none">
            <div className="w-24 h-24 rounded-full border-2 border-amber-400/40 flex items-center justify-center relative shadow-[0_0_20px_rgba(251,191,36,0.2)]">
              <div className="w-18 h-18 rounded-full border border-amber-400/60 border-dashed animate-spin-slow" />
              <div className="w-12 h-12 rounded-full border-2 border-purple-400/60 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              </div>
            </div>
            <div className="mt-3 font-serif font-black tracking-widest text-base text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 drop-shadow">
              WIXOSS
            </div>
            <div className="text-[8px] font-mono tracking-widest text-white/50 uppercase mt-0.5">
              Trading Card Game
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 via-transparent to-cyan-500/20 pointer-events-none" />
          {isHoloActive && <div className="holo-rainbow-prism-layer opacity-40 pointer-events-none" />}
          
          {/* Subtle Glare On Back Face (60 FPS interpolated) */}
          {isHoloActive && (
            <div
              ref={backGlareRef}
              data-holo-glare="true"
              className="absolute inset-0 pointer-events-none z-20 mix-blend-color-dodge will-change-[opacity,background]"
              style={{
                background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.7) 0%, rgba(251,191,36,0.35) 35%, transparent 70%)`,
                opacity: 0
              }}
            />
          )}

          <div className="absolute bottom-2.5 left-0 right-0 text-center z-20">
            <span className="px-2.5 py-1 text-[9px] font-mono font-bold tracking-widest text-amber-300 bg-slate-950/85 rounded-md border border-amber-400/50 uppercase shadow-lg">
              WIXOSS OFFICIAL
            </span>
          </div>
        </div>
      </div>

      {/* DUPLICATE QUANTITY BADGE */}
      {showQuantity && showQuantity > 1 && (
        <div className="absolute -top-2 -right-2 z-30 bg-amber-400 text-slate-950 font-black text-xs px-2 py-0.5 rounded-full shadow-lg border border-amber-200">
          x{showQuantity}
        </div>
      )}
    </div>
  );
};
