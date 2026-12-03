import { formatPKR, formatUSD } from '@/lib/format';

type PriceBlockProps = {
  price: number | null;
  compact?: boolean;
};

export default function PriceBlock({ price, compact = false }: PriceBlockProps) {
  if (price === null) {
    return (
      <span className="money money--quote">
        {compact ? 'Quote' : 'Live PKR quote on WhatsApp'}
      </span>
    );
  }

  return (
    <span className={['money', compact && 'money--compact'].filter(Boolean).join(' ')}>
      <span className="money__pkr">{formatPKR(price)}</span>
      <span className="money__usd" title="Approximate. You pay in PKR.">
        {formatUSD(price)}
      </span>
    </span>
  );
}
