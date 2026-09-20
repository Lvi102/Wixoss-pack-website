export type HoloAnimSpeedMode = 'off' | '1min' | '2min' | '3min' | 'seconds';

const SPEED_STORAGE_KEY = 'wixoss_holo_animation_mode';
const ENABLED_STORAGE_KEY = 'wixoss_holo_enabled';

export interface HoloTimingConfig {
  label: string;
  sweep: string;
  urSweep: string;
  rainbow: string;
  sparkles: string;
  borderSr: string;
  borderUr: string;
}

export const HOLO_SPEED_PRESETS: Record<Exclude<HoloAnimSpeedMode, 'off'>, HoloTimingConfig> = {
  '1min': {
    label: '1 Minute (60s)',
    sweep: '60s',
    urSweep: '50s',
    rainbow: '75s',
    sparkles: '45s',
    borderSr: '60s',
    borderUr: '50s'
  },
  '2min': {
    label: '2 Minutes (120s)',
    sweep: '120s',
    urSweep: '95s',
    rainbow: '150s',
    sparkles: '90s',
    borderSr: '120s',
    borderUr: '95s'
  },
  '3min': {
    label: '3 Minutes (180s)',
    sweep: '180s',
    urSweep: '140s',
    rainbow: '210s',
    sparkles: '120s',
    borderSr: '180s',
    borderUr: '140s'
  },
  seconds: {
    label: 'Seconds (Fast 2.4s-5s)',
    sweep: '3.2s',
    urSweep: '2.4s',
    rainbow: '5s',
    sparkles: '2.2s',
    borderSr: '3.5s',
    borderUr: '2.6s'
  }
};

export function getStoredHoloEnabled(): boolean {
  try {
    const saved = localStorage.getItem(ENABLED_STORAGE_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
    const mode = localStorage.getItem(SPEED_STORAGE_KEY);
    if (mode === 'off') return false;
  } catch {
    // ignore
  }
  return true; // Default to ON
}

export function setHoloEnabled(enabled: boolean) {
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  if (root) {
    if (enabled) {
      root.classList.remove('holo-off');
      root.style.setProperty('--holo-active-opacity', '1');
    } else {
      root.classList.add('holo-off');
      root.style.setProperty('--holo-active-opacity', '0');
    }
  }

  try {
    localStorage.setItem(ENABLED_STORAGE_KEY, String(enabled));
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('wixoss-holo-enabled-change', { detail: enabled }));
  }
}

export function applyHoloAnimationSpeed(mode: HoloAnimSpeedMode) {
  if (mode === 'off') {
    setHoloEnabled(false);
    try {
      localStorage.setItem(SPEED_STORAGE_KEY, 'off');
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wixoss-holo-speed-change', { detail: 'off' }));
    }
    return;
  }

  // Turning on a specific timing mode
  setHoloEnabled(true);
  const preset = HOLO_SPEED_PRESETS[mode] || HOLO_SPEED_PRESETS['2min'];
  const root = typeof document !== 'undefined' ? document.documentElement : null;

  if (root) {
    root.style.setProperty('--holo-sweep-duration', preset.sweep);
    root.style.setProperty('--holo-ur-sweep-duration', preset.urSweep);
    root.style.setProperty('--holo-rainbow-duration', preset.rainbow);
    root.style.setProperty('--holo-sparkles-duration', preset.sparkles);
    root.style.setProperty('--holo-border-sr-duration', preset.borderSr);
    root.style.setProperty('--holo-border-ur-duration', preset.borderUr);
  }

  try {
    localStorage.setItem(SPEED_STORAGE_KEY, mode);
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('wixoss-holo-speed-change', { detail: mode }));
  }
}

export function getStoredHoloAnimationSpeed(): HoloAnimSpeedMode {
  if (!getStoredHoloEnabled()) {
    return 'off';
  }
  try {
    const saved = localStorage.getItem(SPEED_STORAGE_KEY) as HoloAnimSpeedMode;
    if (saved === 'off') return 'off';
    if (saved && (saved in HOLO_SPEED_PRESETS)) {
      return saved;
    }
  } catch {
    // ignore
  }
  // Default to Minutes mode (2 Minutes per cycle)
  return '2min';
}

// Auto-initialize on script load
if (typeof document !== 'undefined') {
  const isEnabled = getStoredHoloEnabled();
  setHoloEnabled(isEnabled);
  if (isEnabled) {
    applyHoloAnimationSpeed(getStoredHoloAnimationSpeed());
  } else {
    document.documentElement.classList.add('holo-off');
  }
}

