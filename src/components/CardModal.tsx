import React, { useState, useEffect } from 'react';
import { WixossCard } from '../types/wixoss';
import { HoloCard } from './HoloCard';
import { getTakaratomyCardUrl, getCardImageUrl, getCardArtPlaceholder } from '../data/wixossSets';
import { getCardExpValue } from '../utils/accountManager';
import { playSound } from '../utils/audio';
import { X, Sparkles, ExternalLink, RotateCw, Eye, ShieldCheck, Image as ImageIcon, Layers, EyeOff } from 'lucide-react';
import { getStoredHoloEnabled, applyHoloAnimationSpeed } from '../utils/holoAnimationManager';

interface CardModalProps {
  card: WixossCard | null;
  onClose: () => void;
  ownedCount?: number;
  onUpdateQuantity?: (cardId: string, count: number) => void;
}

export const CardModal: React.FC<CardModalProps> = ({
  card,
  onClose,
  ownedCount = 0,
  onUpdateQuantity
}) => {
  const [isFlipped, setIsFlipped] = useState<boolean>(true); // true = front, false = back
  const [displayMode, setDisplayMode] = useState<'3d' | 'scan'>('3d'); // '3d' | 'scan'
  const [isHoloOn, setIsHoloOn] = useState<boolean>(() => getStoredHoloEnabled());

  useEffect(() => {
    const handleHoloChange = (e: Event) => {
      const customEvent = e as CustomEvent<boolean | string>;
      if (typeof customEvent.detail === 'boolean') {
        setIsHoloOn(customEvent.detail);
      } else if (customEvent.detail === 'off') {
        setIsHoloOn(false);
      } else {
        setIsHoloOn(getStoredHoloEnabled());
      }
    };
    window.addEventListener('wixoss-holo-enabled-change', handleHoloChange);
    window.addEventListener('wixoss-holo-speed-change', handleHoloChange);
    return () => {
      window.removeEventListener('wixoss-holo-enabled-change', handleHoloChange);
      window.removeEventListener('wixoss-holo-speed-change', handleHoloChange);
    };
  }, []);

  // Reset to front face whenever card changes
  useEffect(() => {
    setIsFlipped(true);
    setDisplayMode('3d');
  }, [card?.id]);

  // Keyboard shortcut listener (Space, F, or Arrow keys to flip card, Escape to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' || e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        playSound.cardFlip();
        setIsFlipped(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!card) return null;

  const handleToggleFlip = () => {
    playSound.cardFlip();
    setIsFlipped(prev => !prev);
  };

  const officialImageUrl = getCardImageUrl(card);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#131318] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden p-5 sm:p-6 text-white flex flex-col md:flex-row gap-5 sm:gap-6">
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white transition-colors"
          title="Close (Esc)"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT COLUMN: 3D CARD DISPLAY / FULL OFFICIAL SCAN & FLIP CONTROLS */}
        <div className="flex flex-col items-center justify-center shrink-0">
          {/* DISPLAY MODE SWITCHER & HOLO TOGGLE */}
          <div className="mb-2.5 flex items-center p-0.5 bg-[#0D0D11] border border-white/[0.08] rounded-xl text-[11px] font-mono gap-1">
            <button
              onClick={() => {
                playSound.click();
                setDisplayMode('3d');
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                displayMode === '3d'
                  ? 'bg-fuchsia-600/30 text-fuchsia-200 border border-fuchsia-500/40 font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>3D Card</span>
            </button>
            <button
              onClick={() => {
                playSound.click();
                setDisplayMode('scan');
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                displayMode === 'scan'
                  ? 'bg-amber-500/30 text-amber-200 border border-amber-500/40 font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>Full Scan</span>
            </button>
            <div className="w-[1px] h-3.5 bg-white/15 mx-0.5" />
            <button
              id="btn-modal-toggle-holo"
              onClick={() => {
                playSound.click();
                if (isHoloOn) {
                  applyHoloAnimationSpeed('off');
                } else {
                  applyHoloAnimationSpeed('2min');
                }
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all border ${
                isHoloOn
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                  : 'bg-zinc-800/80 text-zinc-400 border-zinc-700 hover:text-white'
              }`}
              title={isHoloOn ? 'Holographic Foil: ON (Click to turn OFF)' : 'Holographic Foil: OFF (Click to turn ON)'}
            >
              {isHoloOn ? <Sparkles className="w-3 h-3 text-amber-400" /> : <EyeOff className="w-3 h-3 text-rose-400" />}
              <span>{isHoloOn ? 'Foil ON' : 'Foil OFF'}</span>
            </button>
          </div>

          {displayMode === '3d' ? (
            <div className="relative group">
              <HoloCard
                card={card}
                size="lg"
                isFlipped={isFlipped}
                onFlip={handleToggleFlip}
                interactiveFlip={true}
              />
              {/* Hover Flip Hint Overlay */}
              <div className="absolute top-2 right-2 z-30 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 backdrop-blur px-2 py-0.5 rounded-md border border-white/20 text-[9px] font-mono text-white/80 flex items-center gap-1">
                <RotateCw className="w-2.5 h-2.5 text-fuchsia-400 animate-spin" /> Click to Flip
              </div>
            </div>
          ) : (
            <div className="w-[210px] h-[294px] rounded-xl overflow-hidden border-2 border-amber-500/50 shadow-2xl bg-black flex items-center justify-center relative group">
              <img
                src={officialImageUrl}
                alt={card.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = getCardArtPlaceholder(card);
                }}
                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute bottom-2 inset-x-2 px-2 py-0.5 rounded bg-black/85 backdrop-blur border border-white/10 text-[9px] font-mono text-amber-300 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" /> Takara Tomy Scan
              </div>
            </div>
          )}

          {/* 3D FLIP BUTTON & STATUS PILL (visible in 3d mode) */}
          {displayMode === '3d' && (
            <div className="mt-3 w-full flex flex-col items-center gap-1.5">
              <button
                onClick={handleToggleFlip}
                className={`w-full max-w-[210px] py-1.5 px-3 rounded-xl border text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 ${
                  isFlipped
                    ? 'bg-fuchsia-600/20 hover:bg-fuchsia-600/30 text-fuchsia-200 border-fuchsia-500/40 shadow-fuchsia-950/40'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-400/40 shadow-amber-950/40'
                }`}
                title="Click or press Space / F to flip card"
              >
                <RotateCw className={`w-3.5 h-3.5 ${!isFlipped ? 'rotate-180' : ''} transition-transform duration-500`} />
                <span>{isFlipped ? 'Flip to Back Face' : 'Flip to Front Face'}</span>
              </button>

              <div className="flex items-center gap-2 text-[10px] text-white/40 font-mono">
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3 text-fuchsia-400" />
                  {isFlipped ? 'Viewing Front Face' : 'Viewing Official Back'}
                </span>
                <span>•</span>
                <span className="text-white/30">[Space / F to Flip]</span>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: CARD DETAILS */}
        <div className="flex-1 flex flex-col justify-between space-y-4 min-w-0">
          <div>
            {/* CARD TITLE & CODE */}
            <div className="flex items-start justify-between pr-8">
              <div className="min-w-0">
                <span className="text-[11px] font-mono text-fuchsia-400 font-bold block mb-0.5">{card.code}</span>
                <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-white truncate">{card.name}</h2>
                {card.japaneseName && (
                  <p className="text-xs text-white/40 font-sans truncate">{card.japaneseName}</p>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <span className="px-2.5 py-1 text-xs font-mono font-bold rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-sm">
                  {card.rarity}
                </span>
                <span className={`px-2 py-1 text-xs font-mono font-bold rounded-lg border ${
                  getCardExpValue(card.rarity) === 100
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                    : 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-400/20'
                }`}>
                  +{getCardExpValue(card.rarity)} XP
                </span>
              </div>
            </div>

            {/* QUICK STATS BADGES */}
            <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-mono">
              <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-white/60">
                Type: <strong className="text-white">{card.type}</strong>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-white/60">
                Color: <strong className="text-white">{card.color}</strong>
              </span>
              {!['SPELL', 'ARTS', 'PIECE', 'COIN'].includes(card.type) && card.level !== undefined && (
                <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-fuchsia-300">
                  Level: <strong className="text-white">{card.level}</strong>
                </span>
              )}
              {card.power !== undefined && (
                <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-rose-300">
                  Power: <strong className="text-white">{card.power}</strong>
                </span>
              )}
              {card.signiClass && (
                <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-indigo-300">
                  Class: <strong className="text-white">{card.signiClass}</strong>
                </span>
              )}
              {card.team && (
                <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-pink-300">
                  Team: <strong className="text-white">{card.team}</strong>
                </span>
              )}
              {card.limit !== undefined && (
                <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-amber-300">
                  Limit: <strong className="text-white">{card.limit}</strong>
                </span>
              )}
              {card.growCost && (
                <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-emerald-300">
                  Grow: <strong className="text-white">{card.growCost}</strong>
                </span>
              )}
              {card.artCredit && (
                <span className="px-2 py-0.5 rounded-md bg-[#0D0D11] border border-white/[0.08] text-cyan-300">
                  Illustrator: <strong className="text-white">{card.artCredit}</strong>
                </span>
              )}
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" /> Official Art (No AI)
              </span>
            </div>

            {/* ABILITY TEXT BOX */}
            <div className="mt-3.5 p-3 bg-[#0D0D11] rounded-xl border border-white/[0.08] space-y-1.5">
              <h4 className="text-[10px] font-bold text-fuchsia-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Ability Effect
              </h4>
              <p className="text-xs text-white/90 leading-relaxed font-sans whitespace-pre-line">
                {card.ability && card.ability !== '-' ? card.ability : <span className="text-white/40 italic">None</span>}
              </p>

              {card.lifeBurst && (
                <div className="mt-2 pt-2 border-t border-white/[0.06]">
                  <span className="text-[10px] font-bold text-fuchsia-300 uppercase tracking-wider block mb-0.5">
                    Life Burst
                  </span>
                  <p className="text-xs text-fuchsia-200/90 italic">{card.lifeBurst}</p>
                </div>
              )}
            </div>

            {/* FLAVOR TEXT */}
            {card.flavorText && (
              <p className="mt-2.5 text-xs text-white/40 italic font-serif">"{card.flavorText}"</p>
            )}
          </div>

          {/* FOOTER ACTIONS: WIKI LINK, TAKARA TOMY OFFICIAL LINK & INVENTORY STEPPER */}
          <div className="pt-3.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {card.wikiUrl && (
                <a
                  href={card.wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-indigo-200 text-xs font-mono transition-colors"
                  title="Open official WIXOSS Fandom Wiki page"
                >
                  <span>Wiki</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <a
                href={getTakaratomyCardUrl(card)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-200 text-xs font-mono transition-colors"
                title="View card on Takara Tomy Official Card Database"
              >
                <span>Official DB</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center space-x-1.5 bg-[#0D0D11] border border-white/[0.08] rounded-xl p-1">
              <button
                type="button"
                onClick={() => onUpdateQuantity && onUpdateQuantity(card.id, Math.max(0, ownedCount - 1))}
                className="w-6 h-6 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white flex items-center justify-center font-mono font-bold text-xs"
                title="Decrease count"
              >
                -
              </button>
              <div className="text-center font-mono px-1.5">
                <span className="text-[8px] text-white/40 uppercase tracking-wider block">Owned</span>
                <span className="text-xs font-bold text-fuchsia-400">{ownedCount}</span>
              </div>
              <button
                type="button"
                onClick={() => onUpdateQuantity && onUpdateQuantity(card.id, ownedCount + 1)}
                className="w-6 h-6 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white flex items-center justify-center font-mono font-bold text-xs"
                title="Increase count"
              >
                +
              </button>
              {ownedCount > 0 && onUpdateQuantity && (
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(card.id, 0)}
                  className="px-2 py-0.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-[10px] font-mono ml-1"
                  title="Set quantity to 0"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
