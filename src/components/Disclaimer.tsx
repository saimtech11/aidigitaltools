import type { Product } from '@/lib/content';

type DisclaimerProps = {
  product: Product;
};

export default function Disclaimer({ product }: DisclaimerProps) {
  const owner = product.brand_owner || `${product.brand} and its respective owners`;

  return (
    <p className="disclaimer small muted">
      {product.brand} is a trademark of {owner}. AI Digital Tools is an independent reseller and is not
      affiliated with or endorsed by {owner}.
    </p>
  );
}
