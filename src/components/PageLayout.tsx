import type { ReactNode } from 'react';
import Breadcrumbs from './Breadcrumbs';
import type { Crumb } from '@/lib/schema';

type PageLayoutProps = {
  title: string;
  crumbs: Crumb[];
  schema?: string;
  lede?: string;
  children: ReactNode;
};

export default function PageLayout({ title, crumbs, schema, lede, children }: PageLayoutProps) {
  return (
    <div className="wrap page">
      <Breadcrumbs items={crumbs} />
      <h1>{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      <div className="prose">{children}</div>
      {schema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      )}
    </div>
  );
}
