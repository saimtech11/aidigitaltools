'use client';

import { useEffect } from 'react';
import WaIcon from './WaIcon';

type StickyBarProps = {
  productId: number;
  productName: string;
  pricePkr: number | null;
  priceLabel: string;
  link: string;
};

export default function StickyBar({
  productId,
  productName,
  pricePkr,
  priceLabel,
  link,
}: StickyBarProps) {
  useEffect(() => {
    const bar = document.getElementById('sticky-bar');
    const buy = document.getElementById('buy-box');
    if (!bar || !buy || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          bar.classList.toggle('is-hidden', entry.isIntersecting);
        }
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(buy);
    return () => io.disconnect();
  }, []);

  return (
    <div className="sticky-bar" id="sticky-bar">
      <div className="sticky-bar__price">
        <span className="sticky-bar__label">Price</span>
        <span className="num">{priceLabel}</span>
      </div>
      <a
        className="btn"
        href={link}
        rel="noopener"
        data-item-id={String(productId)}
        data-item-name={productName}
        data-value={pricePkr ?? ''}
      >
        <WaIcon size={18} />
        <span>{pricePkr === null ? 'Get price' : 'Order on WhatsApp'}</span>
      </a>
    </div>
  );
}
