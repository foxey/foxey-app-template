// Icons: Material Symbols Rounded from the sprite (design/icons/sprite.svg). Icons that carry meaning or start an
// action always come with a visible text label; decorative icons are hidden from screen readers (the default here).

const SPRITE = new URL('../icons/sprite.svg', import.meta.url).href;
const NS = 'http://www.w3.org/2000/svg';

/** @param {string} name e.g. 'check-circle' (file name with underscores becomes dashes)
 *  @param {{label?: string, className?: string}} [opts] label makes the icon meaningful on its own */
export function icon(name, { label, className = '' } = {}) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', `fx-icon ${className}`.trim());
  if (label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `${SPRITE}#icon-${name}`);
  svg.append(use);
  return svg;
}

export const spriteHref = SPRITE;
