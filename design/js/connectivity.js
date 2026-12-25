// Online state with an override, so a design gallery can show the offline state of real views.
// Views call isOnline() instead of reading navigator.onLine, and subscribe with onConnectivityChange().

let override = null;
const EVENT = 'fx-connectivity';

/** True when the app should behave as online. */
export function isOnline() {
  if (override !== null) return override;
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

/** Forces online (true) or offline (false); null follows the browser again. For galleries and tests. */
export function setOnlineOverride(value) {
  override = value;
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT));
}

/** Calls `listener` on every change, real or forced. Returns an unsubscribe function. */
export function onConnectivityChange(listener) {
  for (const type of ['online', 'offline', EVENT]) window.addEventListener(type, listener);
  return () => {
    for (const type of ['online', 'offline', EVENT]) window.removeEventListener(type, listener);
  };
}
