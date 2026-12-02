import type { Product } from '@/lib/content';
import { SITE } from '@/config/site';
import { availabilityLabel, productPath } from '@/lib/catalog';
import { shortDate } from '@/lib/format';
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
  const specRows = ['Price', 'Duration', 'Warranty', 'Type'].filter((key) => product.spec[key]);

  return (
    <aside className="buy" id="buy-box" aria-label="Order this plan">
      <div className="buy__head">
        <PriceBlock price={product.price_pkr} />
        <span
          className={[
            'badge',
            product.availability === 'InStock' ? 'badge--ok' : 'badge--warn',
          ].join(' ')}
        >
          {availabilityLabel(product.availability)}
        </span>
      </div>

      <dl className="spec-card">
        {specRows.map((key) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{product.spec[key]}</dd>
          </div>
        ))}
      </dl>

      <div className="buy__cta">
        <a
          className="btn btn--block"
          href={orderLink}
          rel="noopener"
          data-item-id={String(product.id)}
          data-item-name={product.name}
          data-value={product.price_pkr ?? ''}
        >
          <WaIcon size={20} />
          {product.price_pkr === null ? "Get today's price" : 'Order on WhatsApp'}
        </a>
        <a className="btn btn--ghost btn--block" href={questionLink} rel="noopener">
          Ask a question
        </a>
      </div>

      <ul className="chip-row buy__pay" aria-label="Payment methods">
        {SITE.payments.slice(0, 5).map((method) => (
          <li className="chip" key={method}>
            {method}
          </li>
        ))}
      </ul>

      <p className="buy__note small muted">
        Warranty: {product.spec.Warranty ?? 'see plan details'} · Delivery on WhatsApp
      </p>
      <p className="buy__note small muted">Last updated {shortDate(product.last_updated)}</p>
    </aside>
  );
}
