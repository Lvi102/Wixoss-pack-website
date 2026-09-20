import React, { useState, useEffect } from 'react';
import { Package, BookOpen, KeyRound, PieChart as PieIcon, Sliders, Sparkles, EyeOff } from 'lucide-react';
import { UserAccount } from '../types/account';
import { AVATAR_OPTIONS } from '../utils/accountManager';
import { FpsIndicator } from './FpsIndicator';
import { getStoredHoloEnabled, applyHoloAnimationSpeed } from '../utils/holoAnimationManager';

export type NavTab = 'pack' | 'custom-pack' | 'collection';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  totalPacksOpened?: number;
  totalCardsCollected?: number;
  account: UserAccount;
  onOpenAccountModal: () => void;
  onOpenProbabilityTracker?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  totalPacksOpened = 0,
  totalCardsCollected = 0,
  account,
  onOpenAccountModal,
  onOpenProbabilityTracker
}) => {
  const tabs: Array<{ id: NavTab; label: string; icon: React.ReactNode; badge?: string | number }> = [
    { 
      id: 'pack', 
      label: 'Booster Simulator', 
      icon: <Package className="w-4 h-4" />
    },
    { 
      id: 'custom-pack', 
      label: 'Custom Pack Studio', 
      icon: <Sliders className="w-4 h-4 text-fuchsia-400" />
    },
    { 
      id: 'collection', 
      label: 'Collection', 
      icon: <BookOpen className="w-4 h-4" />,
      badge: totalCardsCollected > 0 ? `${totalCardsCollected}` : undefined
    }
  ];

  const currentAvatar = AVATAR_OPTIONS.find(a => a.id === account.avatarId) || AVATAR_OPTIONS[0];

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

  const toggleHolo = () => {
    if (isHoloOn) {
      applyHoloAnimationSpeed('off');
    } else {
      applyHoloAnimationSpeed('2min');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0D0D11]/95 backdrop-blur-md border-b border-white/[0.08] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* APP LOGO & BRAND */}
        <div
          onClick={() => onSelectTab('pack')}
          className="flex items-center gap-3 cursor-pointer select-none group shrink-0"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-fuchsia-600 rounded-lg flex items-center justify-center shadow-[0_0_12px_rgba(124,58,237,0.25)] group-hover:scale-105 transition-transform">
            <span className="text-white font-black text-base">W</span>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider uppercase text-white/95 flex items-center gap-2">
              <span>WixPack</span>
            </h1>
          </div>
        </div>

        {/* CENTER NAVIGATION TABS */}
        <nav className="hidden md:flex items-center space-x-1 bg-[#131318] border border-white/[0.08] p-1 rounded-xl">
          {tabs.map(tab => (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => onSelectTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-2 transition-all tracking-wider uppercase ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-950/40'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                  activeTab === tab.id
                    ? 'bg-black/30 text-white'
                    : 'bg-white/10 text-white/60'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* RIGHT CONTROLS: HOLO TOGGLE, FPS METER, PROBABILITY TRACKER & ACCOUNT */}
        <div className="flex items-center space-x-2">
          {/* Quick 1-Click HoloCard ON/OFF Switch */}
          <button
            id="navbar-holo-toggle"
            onClick={toggleHolo}
            className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold flex items-center space-x-1.5 transition-all select-none ${
              isHoloOn
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20 shadow-sm'
                : 'bg-zinc-800/80 text-zinc-400 border-zinc-700 hover:text-white hover:border-zinc-500'
            }`}
            title={isHoloOn ? 'HoloCard Foil: ON (Click to turn OFF)' : 'HoloCard Foil: OFF (Click to turn ON)'}
          >
            {isHoloOn ? (
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-rose-400" />
            )}
            <span className="hidden sm:inline font-sans text-[11px]">
              {isHoloOn ? 'Holo ON' : 'Holo OFF'}
            </span>
          </button>

          {/* 60 / 120 / 200 FPS Real-time Status Indicator & Holo Engine HUD */}
          <FpsIndicator />

          {onOpenProbabilityTracker && (
            <button
              onClick={onOpenProbabilityTracker}
              className="px-3 py-1.5 rounded-lg bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/30 text-fuchsia-300 hover:text-white text-xs font-bold flex items-center space-x-1.5 transition-all group"
              title="Open Visual Probability Tracker"
            >
              <PieIcon className="w-3.5 h-3.5 text-fuchsia-400 group-hover:rotate-45 transition-transform duration-300" />
              <span className="hidden sm:inline uppercase tracking-wider text-[11px]">Rates Tracker</span>
            </button>
          )}

          {/* ACCOUNT / DATA TRANSFER PILL */}
          <button
            onClick={onOpenAccountModal}
            className="flex items-center space-x-2.5 p-1 pr-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-fuchsia-500/40 transition-all text-left group"
          >
            <div className={`w-7 h-7 rounded-md bg-gradient-to-br ${currentAvatar.gradient} flex items-center justify-center font-bold text-xs shadow-sm`}>
              {currentAvatar.iconLetter}
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="flex items-center space-x-1.5">
                <span className="text-xs font-bold text-white group-hover:text-fuchsia-300 transition-colors truncate max-w-[100px]">
                  {account.username}
                </span>
                <span className="text-[9px] font-bold px-1 py-0.2 rounded bg-fuchsia-500/20 text-fuchsia-300">
                  Lv.{account.level}
                </span>
              </div>
              <div className="text-[10px] text-white/40 font-mono flex items-center gap-1">
                <KeyRound className="w-2.5 h-2.5 text-fuchsia-400" />
                <span>{account.accountNumber}</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* MOBILE NAV BOTTOM STRIP */}
      <div className="md:hidden flex items-center justify-center gap-2 border-t border-white/[0.08] bg-[#0D0D11] px-3 py-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            id={`mobile-nav-tab-${tab.id}`}
            onClick={() => onSelectTab(tab.id)}
            className={`flex-1 py-2 px-3 rounded-lg text-[11px] uppercase font-bold tracking-wider flex items-center justify-center space-x-1.5 shrink-0 transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md'
                : 'text-white/60 hover:text-white bg-white/[0.03]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                activeTab === tab.id ? 'bg-black/30 text-white' : 'bg-white/10 text-white/50'
              }`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}

        {onOpenProbabilityTracker && (
          <button
            onClick={onOpenProbabilityTracker}
            className="py-2 px-3 rounded-lg text-[11px] uppercase font-bold tracking-wider flex items-center justify-center space-x-1 bg-fuchsia-500/10 text-fuchsia-300 border border-fuchsia-500/20"
          >
            <PieIcon className="w-3.5 h-3.5" />
            <span>Rates</span>
          </button>
        )}
      </div>
    </header>
  );
};
