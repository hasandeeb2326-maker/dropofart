import React from 'react';

/**
 * Drop Of Art adaptation of Magic UI's Marquee component.
 * Upstream reference: https://github.com/magicuidesign/magicui
 * Uses local CSS animations to fit the existing Vite + Tailwind 3 setup.
 */
export function Marquee({ children, className = '', reverse = false, pauseOnHover = false, repeat = 2, ...props }) {
  const copies = Array.from({ length: Math.max(2, Math.floor(repeat)) }, (_, index) => index);
  return (
    <div {...props} className={['doa-magic-marquee', reverse ? 'is-reverse' : '', pauseOnHover ? 'pause-on-hover' : '', className].filter(Boolean).join(' ')}>
      <div className="doa-magic-marquee-track">
        {copies.map(index => (
          <div className="doa-magic-marquee-group" key={index} aria-hidden={index > 0 ? 'true' : undefined}>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
