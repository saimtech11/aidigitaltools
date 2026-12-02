import type { Product } from '@/lib/content';
import { productPath } from '@/lib/catalog';
import { formatPKR, formatUSD } from '@/lib/format';

type PriceTableProps = {
  products: Product[];
  caption: string;
};

export default function PriceTable({ products, caption }: PriceTableProps) {
  return (
    <div className="table-wrap">
      <table className="price-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            <th scope="col">Duration</th>
            <th scope="col">Warranty</th>
            <th scope="col">Price (PKR)</th>
            <th scope="col">≈ USD</th>
            <th scope="col">
              <span className="visually-hidden">View</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <th scope="row">
                <a href={productPath(product)}>{product.name}</a>
              </th>
              <td>{product.spec.Duration ?? '—'}</td>
              <td>{product.spec.Warranty ?? '—'}</td>
              <td className="num">
                {product.price_pkr === null ? 'Live quote' : formatPKR(product.price_pkr)}
              </td>
              <td className="num muted">
                {product.price_pkr === null ? '—' : formatUSD(product.price_pkr)}
              </td>
              <td className="num">
                <a href={productPath(product)} aria-label={`View ${product.name}`}>
                  View
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
