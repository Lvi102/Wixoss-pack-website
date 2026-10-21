/**
 * Animation & Accessibility Manager for WIXOSS TCG Simulator
 * Manages 3D pack opening and card reveal animations to support users with motion sensitivity,
 * reduced motion OS preferences, or cognitive/accessibility needs.
 */

const ANIMATIONS_ENABLED_KEY = 'wixoss_enable_3d_pack_animations';
export const ANIMATIONS_CHANGED_EVENT = 'wixoss-animations-enabled-change';

/**
 * Returns whether 3D pack opening and card reveal animations are enabled.
 * Defaults to false if user's OS has 'prefers-reduced-motion: reduce', otherwise defaults to true.
 */
export function getStored3DAnimationsEnabled(): boolean {
  try {
    const saved = localStorage.getItem(ANIMATIONS_ENABLED_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
    // Respect OS-level reduced motion preference if user hasn't explicitly set a preference
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
  } catch {
    // LocalStorage unavailable
  }
  return true;
}

/**
 * Sets user preference for 3D pack opening and card reveal animations.
 * Dispatches an event so all components update in real-time.
 */
export function setStored3DAnimationsEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(ANIMATIONS_ENABLED_KEY, String(enabled));
  } catch {
    // LocalStorage unavailable
  }

  // Dispatch custom event to notify listeners
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<boolean>(ANIMATIONS_CHANGED_EVENT, { detail: enabled })
    );
  }
}
