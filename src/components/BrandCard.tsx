import { hubPath } from '@/lib/catalog';
import { plural } from '@/lib/format';
import Icon from './Icon';
import Logo from './Logo';

export type BrandCardData = {
  slug: string;
  name: string;
  count: number;
  minPrice: number | null;
};

type BrandCardProps = {
  hub: BrandCardData;
};

export default function BrandCard({ hub }: BrandCardProps) {
  return (
    <a className="brand-card" href={hubPath(hub.slug)}>
      <Logo slug={hub.slug} name={hub.name} size={48} />
      <span className="brand-card__body">
        <span className="brand-card__name">{hub.name}</span>
        <span className="brand-card__meta">
          {hub.count} {plural(hub.count, 'plan')}
          {hub.minPrice === null
            ? ' · Live PKR quote'
            : ` · from Rs. ${hub.minPrice.toLocaleString('en-PK')}`}
        </span>
      </span>
      <span className="brand-card__arrow" aria-hidden="true">
        <Icon name="arrow-right" size={16} />
      </span>
    </a>
  );
}
