import type { Product } from '@/lib/content';
import { isOrderable, productPath } from '@/lib/catalog';
import { SITE } from '@/config/site';
import { waLink } from '@/lib/wa';
import Logo from './Logo';
import PriceBlock from './PriceBlock';

type PriceTableProps = {
  products: Product[];
  caption: string;
  showLogo?: boolean;
};

export default function PriceTable({ products, caption, showLogo = true }: PriceTableProps) {
  return (
    <div className="table-wrap">
      <table className="price-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            <th scope="col" className="num">
              Price
            </th>
            <th scope="col">Duration</th>
            <th scope="col">Warranty</th>
            <th scope="col">Order</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const orderable = isOrderable(product.availability);
            const href = orderable
              ? waLink({
                  name: product.name,
                  price: product.price_pkr,
                  sku: product.sku,
                  url: `${SITE.url}${productPath(product)}`,
                })
              : productPath(product);
            return (
              <tr key={product.id}>
                <th scope="row" className="price-table__plan">
                  <span className="plan-name">
                    {showLogo && (
                      <Logo slug={product.hub_slug} name={product.hub_name} size={28} />
                    )}
                    <a href={productPath(product)}>{product.name}</a>
                  </span>
                </th>
                <td className="price-table__price num">
                  <PriceBlock price={product.price_pkr} compact />
                </td>
                <td className="price-table__duration">{product.spec.Duration ?? '—'}</td>
                <td className="price-table__warranty warranty-cell">{product.spec.Warranty ?? '—'}</td>
                <td className="price-table__order">
                  <a
                    className="order-link"
                    href={href}
                    rel={orderable ? 'noopener noreferrer' : undefined}
                    data-item-id={String(product.id)}
                    data-item-name={product.name}
                    data-value={product.price_pkr ?? ''}
                  >
                    {orderable
                      ? product.price_pkr === null
                        ? 'Get price'
                        : 'Order on WhatsApp'
                      : 'View plan'}
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
