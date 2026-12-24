// Haptic tick for confirmed/saved (confirm) and failed (reject). On by default, configurable, independent of the
// animation setting. Silent where the Vibration API does not exist (iOS Safari, desktop).

const KEY = 'fx.haptics';

export function hapticsEnabled() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setHapticsEnabled(on) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable: the setting just does not persist */
  }
}

/** @param {'confirm'|'reject'} kind */
export function haptic(kind) {
  if (!hapticsEnabled() || typeof navigator === 'undefined' || !navigator.vibrate) return;
  navigator.vibrate(kind === 'reject' ? [40, 60, 40] : 25);
}
