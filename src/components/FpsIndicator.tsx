import React, { useState, useEffect } from 'react';
import { useFpsMeter, setStoredFpsTarget, FpsTarget } from '../utils/fpsManager';
import {
  getStoredHoloAnimationSpeed,
  applyHoloAnimationSpeed,
  HoloAnimSpeedMode,
  HOLO_SPEED_PRESETS
} from '../utils/holoAnimationManager';
import { Gauge, Zap, CheckCircle2, ChevronDown, ChevronUp, Cpu, Flame, Activity, Sparkles, Clock, EyeOff } from 'lucide-react';

interface FpsIndicatorProps {
  className?: string;
}

export const FpsIndicator: React.FC<FpsIndicatorProps> = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hardwareBoost, setHardwareBoost] = useState(true);
  const [holoSpeed, setHoloSpeed] = useState<HoloAnimSpeedMode>(getStoredHoloAnimationSpeed);
  const stats = useFpsMeter(true);

  // Sync HoloCard speed changes
  useEffect(() => {
    const handleSpeedChange = (e: Event) => {
      const customEvent = e as CustomEvent<HoloAnimSpeedMode>;
      if (customEvent.detail) {
        setHoloSpeed(customEvent.detail);
      }
    };
    window.addEventListener('wixoss-holo-speed-change', handleSpeedChange);
    return () => window.removeEventListener('wixoss-holo-speed-change', handleSpeedChange);
  }, []);

  const handleSelectHoloSpeed = (mode: HoloAnimSpeedMode) => {
    setHoloSpeed(mode);
    applyHoloAnimationSpeed(mode);
  };

  const toggleHoloMaster = () => {
    if (holoSpeed === 'off') {
      handleSelectHoloSpeed('2min');
    } else {
      handleSelectHoloSpeed('off');
    }
  };

  // Toggle GPU hardware acceleration class on document root
  const toggleBoost = () => {
    const next = !hardwareBoost;
    setHardwareBoost(next);
    if (next) {
      document.documentElement.classList.add('fps-high-refresh-boost');
    } else {
      document.documentElement.classList.remove('fps-high-refresh-boost');
    }
  };

  const handleSelectFps = (target: FpsTarget) => {
    setStoredFpsTarget(target);
  };

  // Status color based on quality and target
  const statusColors = {
    optimal: stats.targetFps >= 200
      ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
      : stats.targetFps >= 120
      ? 'text-purple-400 bg-purple-500/10 border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.25)]'
      : stats.targetFps >= 60
      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
      : 'text-blue-400 bg-blue-500/10 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]',
    good: 'text-amber-400 bg-amber-500/10 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]',
    dropping: 'text-rose-400 bg-rose-500/10 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
  }[stats.quality];

  const dotColors = {
    optimal: stats.targetFps >= 200
      ? 'bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]'
      : stats.targetFps >= 120
      ? 'bg-purple-400 animate-pulse shadow-[0_0_8px_#c084fc]'
      : stats.targetFps >= 60
      ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]'
      : 'bg-blue-400 animate-pulse shadow-[0_0_8px_#60a5fa]',
    good: 'bg-amber-400',
    dropping: 'bg-rose-400'
  }[stats.quality];

  return (
    <div className={`relative ${className}`}>
      {/* FPS Badge Pill Trigger */}
      <button
        id="fps-counter-badge"
        onClick={() => setIsOpen(!isOpen)}
        className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold flex items-center space-x-1.5 transition-all hover:scale-105 select-none ${statusColors}`}
        title={`Frame Rate Engine (Target: ${stats.targetFps} FPS | Click to switch 120 / 200 FPS)`}
      >
        <span className={`w-2 h-2 rounded-full ${dotColors}`} />
        <span className="font-sans font-bold">{stats.fps}</span>
        <span className="text-[10px] opacity-90">FPS</span>
        {stats.targetFps >= 200 ? (
          <span className="text-[9px] px-1 py-0.2 bg-cyan-400/20 text-cyan-300 font-extrabold rounded tracking-tighter">
            200Hz
          </span>
        ) : stats.targetFps >= 120 ? (
          <span className="text-[9px] px-1 py-0.2 bg-purple-400/20 text-purple-300 font-extrabold rounded tracking-tighter">
            120Hz
          </span>
        ) : stats.targetFps === 30 ? (
          <span className="text-[9px] px-1 py-0.2 bg-blue-400/20 text-blue-300 font-extrabold rounded tracking-tighter">
            30Hz
          </span>
        ) : null}
        {isOpen ? <ChevronUp className="w-3 h-3 opacity-60 ml-0.5" /> : <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />}
      </button>

      {/* Dropdown HUD */}
      {isOpen && (
        <div
          id="fps-details-hud"
          className="absolute right-0 mt-2 w-80 p-3.5 bg-[#121218] border border-white/15 rounded-xl shadow-2xl z-50 text-xs backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
            <div className="flex items-center space-x-1.5">
              <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                High-Refresh Engine
              </span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 font-bold rounded ${
              stats.targetFps === 200
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : stats.targetFps === 120
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : stats.targetFps === 60
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
            }`}>
              TARGET: {stats.targetFps} FPS
            </span>
          </div>

          {/* TARGET FPS SELECTOR: 120 FPS / 200 FPS / 60 FPS */}
          <div className="mb-3">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Select Frame Rate Target</span>
              <span className="text-cyan-400 font-mono">
                {stats.targetFps === 200 ? '5.0ms / frame' : stats.targetFps === 120 ? '8.3ms / frame' : stats.targetFps === 60 ? '16.7ms / frame' : '33.3ms / frame'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {/* 30 FPS Button */}
              <button
                id="btn-fps-30"
                onClick={() => handleSelectFps(30)}
                className={`py-1.5 px-1 rounded-lg font-bold text-[10px] transition-all flex flex-col items-center justify-center border ${
                  stats.targetFps === 30
                    ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-500/30 scale-102'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border-white/10'
                }`}
                title="30 FPS Power-Saver Mode (33.3ms / frame)"
              >
                <div className="flex items-center space-x-1">
                  <Gauge className="w-2.5 h-2.5 text-blue-300" />
                  <span>30 FPS</span>
                </div>
                <span className="text-[8.5px] opacity-75 font-normal">33.3 ms</span>
              </button>

              {/* 60 FPS Button */}
              <button
                id="btn-fps-60"
                onClick={() => handleSelectFps(60)}
                className={`py-1.5 px-1 rounded-lg font-bold text-[10px] transition-all flex flex-col items-center justify-center border ${
                  stats.targetFps === 60
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-500/30 scale-102'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border-white/10'
                }`}
                title="60 FPS Standard Mode (16.7ms / frame)"
              >
                <div className="flex items-center space-x-1">
                  <Gauge className="w-2.5 h-2.5 text-emerald-300" />
                  <span>60 FPS</span>
                </div>
                <span className="text-[8.5px] opacity-75 font-normal">16.7 ms</span>
              </button>

              {/* 120 FPS Button */}
              <button
                id="btn-fps-120"
                onClick={() => handleSelectFps(120)}
                className={`py-1.5 px-1 rounded-lg font-bold text-[10px] transition-all flex flex-col items-center justify-center border ${
                  stats.targetFps === 120
                    ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-500/30 scale-102'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border-white/10'
                }`}
                title="120 FPS High-Refresh Mode (8.3ms / frame)"
              >
                <div className="flex items-center space-x-1">
                  <Zap className="w-2.5 h-2.5 text-purple-300" />
                  <span>120 FPS</span>
                </div>
                <span className="text-[8.5px] opacity-75 font-normal">8.3 ms</span>
              </button>

              {/* 200 FPS Button */}
              <button
                id="btn-fps-200"
                onClick={() => handleSelectFps(200)}
                className={`py-1.5 px-1 rounded-lg font-bold text-[10px] transition-all flex flex-col items-center justify-center border ${
                  stats.targetFps === 200
                    ? 'bg-cyan-600 text-white border-cyan-400 shadow-md shadow-cyan-500/30 scale-102'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border-white/10'
                }`}
                title="200 FPS Ultra-Performance Mode (5.0ms / frame)"
              >
                <div className="flex items-center space-x-1">
                  <Flame className="w-2.5 h-2.5 text-cyan-300" />
                  <span>200 FPS</span>
                </div>
                <span className="text-[8.5px] opacity-75 font-normal">5.0 ms</span>
              </button>
            </div>
          </div>

          {/* HOLOCARD FOIL & EFFECTS CONTROLLER: OFF / MINUTES / SECONDS */}
          <div className="mb-3 pt-2.5 border-t border-white/10">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span className="flex items-center space-x-1">
                {holoSpeed === 'off' ? (
                  <EyeOff className="w-3 h-3 text-rose-400" />
                ) : (
                  <Sparkles className="w-3 h-3 text-amber-400" />
                )}
                <span>HoloCard Foil & Effects</span>
              </span>
              <button
                id="btn-holo-master-toggle"
                onClick={toggleHoloMaster}
                className={`text-[9px] px-1.5 py-0.5 font-mono font-bold rounded border transition-colors ${
                  holoSpeed === 'off'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                }`}
                title="Click to toggle HoloCard Foil effects ON/OFF"
              >
                {holoSpeed === 'off' ? 'STATUS: OFF' : 'STATUS: ON'}
              </button>
            </div>
            
            <div className="grid grid-cols-5 gap-1">
              {/* OFF Button */}
              <button
                id="btn-holo-off"
                onClick={() => handleSelectHoloSpeed('off')}
                className={`py-1 px-1 rounded-md text-[10px] font-bold text-center border transition-all ${
                  holoSpeed === 'off'
                    ? 'bg-rose-500/30 text-rose-200 border-rose-400 shadow-sm ring-1 ring-rose-400/50'
                    : 'bg-white/5 text-slate-400 hover:text-white border-white/10'
                }`}
                title="Disable all HoloCard foil, prisms, sparkles, and reflections (Clean Card Art)"
              >
                OFF
              </button>
              <button
                id="btn-holo-1min"
                onClick={() => handleSelectHoloSpeed('1min')}
                className={`py-1 px-1 rounded-md text-[10px] font-bold text-center border transition-all ${
                  holoSpeed === '1min'
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400 shadow-sm'
                    : 'bg-white/5 text-slate-400 hover:text-white border-white/10'
                }`}
              >
                1 Min
              </button>
              <button
                id="btn-holo-2min"
                onClick={() => handleSelectHoloSpeed('2min')}
                className={`py-1 px-1 rounded-md text-[10px] font-bold text-center border transition-all ${
                  holoSpeed === '2min'
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400 shadow-sm ring-1 ring-amber-400/50'
                    : 'bg-white/5 text-slate-400 hover:text-white border-white/10'
                }`}
              >
                2 Min
              </button>
              <button
                id="btn-holo-3min"
                onClick={() => handleSelectHoloSpeed('3min')}
                className={`py-1 px-1 rounded-md text-[10px] font-bold text-center border transition-all ${
                  holoSpeed === '3min'
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400 shadow-sm'
                    : 'bg-white/5 text-slate-400 hover:text-white border-white/10'
                }`}
              >
                3 Min
              </button>
              <button
                id="btn-holo-sec"
                onClick={() => handleSelectHoloSpeed('seconds')}
                className={`py-1 px-1 rounded-md text-[10px] font-bold text-center border transition-all ${
                  holoSpeed === 'seconds'
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400 shadow-sm'
                    : 'bg-white/5 text-slate-400 hover:text-white border-white/10'
                }`}
              >
                Secs
              </button>
            </div>
            <div className="mt-1.5 text-[9px] text-slate-400 flex items-center justify-between px-0.5">
              <span className="flex items-center space-x-1">
                <Clock className="w-2.5 h-2.5 text-slate-500" />
                <span>Effect Mode:</span>
              </span>
              <span className={`font-mono ${holoSpeed === 'off' ? 'text-rose-300 font-bold' : 'text-amber-300'}`}>
                {holoSpeed === 'off' ? 'Disabled (Clean Art)' : `${HOLO_SPEED_PRESETS[holoSpeed]?.sweep || '120s'} sweep`}
              </span>
            </div>
          </div>

          {/* Metrics */}
          <div className="space-y-1.5 text-slate-300">
            <div className="flex items-center justify-between py-1 bg-white/[0.03] px-2 rounded">
              <span className="text-slate-400">Current Rate:</span>
              <span className="font-mono font-bold text-white text-sm">
                {stats.fps} FPS
              </span>
            </div>

            <div className="flex items-center justify-between py-1 bg-white/[0.03] px-2 rounded">
              <span className="text-slate-400">Active Frame Time:</span>
              <span className="font-mono text-cyan-400 font-semibold">
                {stats.frameTimeMs} ms <span className="text-slate-500 text-[10px]">/ {stats.targetFrameTimeMs}ms target</span>
              </span>
            </div>

            <div className="flex items-center justify-between py-1 bg-white/[0.03] px-2 rounded">
              <span className="text-slate-400">Sub-frame Precision:</span>
              <span className="flex items-center text-cyan-400 font-medium text-[11px]">
                <CheckCircle2 className="w-3 h-3 mr-1 inline" /> {stats.targetFps >= 120 ? 'Ultra-High Dynamic' : 'Standard'}
              </span>
            </div>

            {/* GPU Boost */}
            <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-[11px] text-slate-300">GPU Hardware Accel:</span>
              </div>
              <button
                onClick={toggleBoost}
                className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors ${
                  hardwareBoost
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {hardwareBoost ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
