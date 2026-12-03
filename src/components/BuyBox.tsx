import type { Product } from '@/lib/content';
import { SITE } from '@/config/site';
import { availabilityLabel, productPath } from '@/lib/catalog';
import { formatPKR, shortDate } from '@/lib/format';
import { waLink, waQuestion } from '@/lib/wa';
import PriceBlock from './PriceBlock';
import WaIcon from './WaIcon';

type BuyBoxProps = {
  product: Product;
};

export default function BuyBox({ product }: BuyBoxProps) {
  const url = `${SITE.url}${productPath(product)}`;
  const orderLink = waLink({
    name: product.name,
    price: product.price_pkr,
    sku: product.sku,
    url,
  });
  const questionLink = waQuestion(product.name, url);

  return (
    <aside className="price-panel" id="buy-box" aria-label="Price and order panel">
      <div className="price-panel__top">
        <div>
          <span className="price-panel__label">Price in Pakistan</span>
          <span className="price-panel__price">
            <PriceBlock price={product.price_pkr} />
          </span>
          <p className="price-panel__note">* approximate, billed in fixed PKR</p>
        </div>
        <span className="price-panel__badge">{product.spec.Duration ?? 'Plan'}</span>
      </div>

      <dl className="price-panel__facts">
        <div>
          <dt>Price</dt>
          <dd className="num">
            {product.price_pkr === null ? 'Live PKR quote' : formatPKR(product.price_pkr)}
          </dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>{product.spec.Duration ?? '—'}</dd>
        </div>
        <div>
          <dt>Warranty</dt>
          <dd>{product.spec.Warranty ?? 'See plan details'}</dd>
        </div>
        <div>
          <dt>Type</dt>
          <dd>{product.spec.Type ?? '—'}</dd>
        </div>
      </dl>

      <p className="price-panel__pay">Pay with {SITE.payments.join(', ')}</p>

      <div className="price-panel__cta">
        <a
          className="btn btn--cta btn--block"
          href={orderLink}
          rel="noopener noreferrer"
          data-item-id={String(product.id)}
          data-item-name={product.name}
          data-value={product.price_pkr ?? ''}
        >
          <WaIcon size={18} />
          {product.price_pkr === null ? "Get today's price" : 'Order on WhatsApp'}
        </a>
        <a
          className="price-panel__ask"
          href={questionLink}
          rel="noopener noreferrer"
          data-item-id={String(product.id)}
          data-item-name={product.name}
        >
          Ask a question first
        </a>
      </div>

      <div className="price-panel__foot">
        <span>Last updated {shortDate(product.last_updated)}</span>
        <span>{availabilityLabel(product.availability)}</span>
      </div>
    </aside>
  );
}
