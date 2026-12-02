import type { Product } from '@/lib/content';
import { productPath } from '@/lib/catalog';
import PriceBlock from './PriceBlock';

type ProductCardProps = {
  product: Product;
  eager?: boolean;
};

export default function ProductCard({ product, eager = false }: ProductCardProps) {
  const image = product.images[0];

  return (
    <article className="pcard">
      <a className="pcard__link" href={productPath(product)}>
        <div className="pcard__media">
          <picture>
            <source srcSet={`/images/${image.file.replace(/\.webp$/, '.avif')}`} type="image/avif" />
            <img
              src={`/images/${image.file}`}
              alt={image.alt}
              width={1214}
              height={750}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
            />
          </picture>
        </div>
        <div className="pcard__body">
          <span className="pcard__brand">{product.brand}</span>
          <h3 className="pcard__title">{product.name}</h3>
          <PriceBlock price={product.price_pkr} compact />
        </div>
      </a>
    </article>
  );
}
