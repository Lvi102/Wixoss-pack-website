import React, { useEffect } from 'react';
import { WixossCard } from '../types/wixoss';
import { getTakaratomyCardUrl, getCardImageUrl, getCardArtPlaceholder, getCardBoosterSet, getPackCoverArtPlaceholder } from '../data/wixossSets';
import { getCardExpValue } from '../utils/accountManager';
import { X, Sparkles, ExternalLink, ShieldCheck } from 'lucide-react';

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
  // Keyboard shortcut listener (Escape to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!card) return null;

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

        {/* LEFT COLUMN: OFFICIAL CARD SCAN */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="mb-2.5 flex items-center justify-between w-full max-w-[220px] px-1 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Takara Tomy Scan
            </span>
            <span className="text-white/40 text-[10px]">
              Official Card
            </span>
          </div>

          {/* OFFICIAL CARD SCAN DISPLAY */}
          <div
            className="w-[220px] h-[308px] rounded-xl overflow-hidden border-2 border-amber-500/40 shadow-2xl bg-black flex items-center justify-center relative select-none"
          >
            <img
              src={officialImageUrl}
              alt={card.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = getCardArtPlaceholder(card);
              }}
              className="w-full h-full object-contain"
            />
            <div className="absolute bottom-2 inset-x-2 px-2 py-0.5 rounded bg-black/85 backdrop-blur border border-white/10 text-[9px] font-mono text-amber-300 text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Takara Tomy Official Scan
            </div>
          </div>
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
                  getCardExpValue(card.rarity) >= 50
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/40 shadow-sm'
                    : getCardExpValue(card.rarity) >= 35
                    ? 'bg-purple-500/15 text-purple-300 border-purple-400/35'
                    : getCardExpValue(card.rarity) >= 20
                    ? 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-400/25'
                    : 'bg-white/5 text-slate-300 border-white/10'
                }`}>
                  +{getCardExpValue(card.rarity)} XP
                </span>
              </div>
            </div>

            {/* QUICK STATS BADGES */}
            {(() => {
              const boosterSet = getCardBoosterSet(card);
              if (!boosterSet) return null;
              return (
                <div className="mt-2.5 flex items-center space-x-2.5 p-2 rounded-xl bg-[#0D0D11] border border-white/[0.08] shadow-sm">
                  <div className="relative w-5 h-9 aspect-[505/1007] rounded overflow-hidden border border-white/20 bg-black shrink-0 shadow">
                    <img
                      src={boosterSet.coverImage}
                      alt={boosterSet.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(boosterSet);
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[9px] font-mono text-fuchsia-400 font-bold uppercase tracking-wider">Booster Pack</span>
                      {boosterSet.era && (
                        <span className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {boosterSet.era}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-white truncate">
                      {boosterSet.code} • {boosterSet.name}
                    </div>
                  </div>
                </div>
              );
            })()}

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
