import { formatPKR, formatUSD } from '@/lib/format';

type PriceBlockProps = {
  price: number | null;
  compact?: boolean;
  showPkrLabel?: boolean;
};

export default function PriceBlock({ price, compact = false, showPkrLabel = false }: PriceBlockProps) {
  if (price === null) {
    return (
      <span className="price price--quote">
        {compact ? 'Live quote' : 'Live PKR quote on WhatsApp'}
      </span>
    );
  }

  return (
    <span className={['price', compact && 'price--compact'].filter(Boolean).join(' ')}>
      <span className="price__pkr num">{formatPKR(price)}</span>
      <span className="price__usd num" title="Approximate. You pay in PKR.">
        {formatUSD(price)}
      </span>
      {showPkrLabel && <span className="visually-hidden">Price in Pakistani rupees</span>}
    </span>
  );
}
