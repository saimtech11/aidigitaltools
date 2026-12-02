import type { Crumb } from '@/lib/schema';

type BreadcrumbsProps = {
  items: Crumb[];
};

const toPath = (url: string): string => url.replace(/^https?:\/\/[^/]+/, '') || '/';

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  const trail = items.map((item, index) => ({
    name: item.name,
    href: toPath(item.url),
    current: index === items.length - 1,
  }));

  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((item) => (
          <li key={item.href}>
            {item.current ? <span aria-current="page">{item.name}</span> : <a href={item.href}>{item.name}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
