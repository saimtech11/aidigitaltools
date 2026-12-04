import type { CSSProperties } from 'react';
import { logoFor, monogramFor } from '@/lib/logos';

type LogoProps = {
  slug: string;
  name?: string;
  size?: number;
  className?: string;
};

/**
 * A brand logo tile. Logos are decorative because the brand name is always
 * printed next to them, so `alt=""` keeps screen readers from hearing it twice.
 * Hubs without a supplied tile fall back to our own monogram tile.
 */
export default function Logo({ slug, name = '', size = 48, className = '' }: LogoProps) {
  const entry = logoFor(slug);
  const src = entry ? (size <= 48 ? entry.small : entry.webp) : null;
  const style = { '--s': `${size}px` } as CSSProperties;

  return (
    <span
      className={['logo-tile', !entry && 'logo-tile--mono', className].filter(Boolean).join(' ')}
      style={style}
      aria-hidden="true"
    >
      {src ? (
        <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />
      ) : (
        <span>{monogramFor(slug, name)}</span>
      )}
    </span>
  );
}
