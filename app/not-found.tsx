import type { Metadata } from 'next';
import { CATEGORIES } from '@/config/categories';
import { SITE } from '@/config/site';
import { categoryPath } from '@/lib/catalog';
import { organizationNode, serialise, webPageNode, websiteNode } from '@/lib/schema';
import { pageMetadata } from '@/lib/metadata';

const title = 'Page not found';
const description =
  'That page does not exist. Browse categories or search all tools on AI Digital Tools.';

const schema = serialise([
  organizationNode(),
  websiteNode(),
  webPageNode({
    url: `${SITE.url}/404.html`,
    name: title,
    description,
  }),
]);

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: '/404.html',
  ogImage: '/og/page.png',
  noindex: true,
});

export default function NotFound() {
  return (
    <>
      <div className="wrap notfound">
        <p className="code">404</p>
        <h1>Page not found</h1>
        <p className="lede">
          The page you were looking for has moved or never existed. Search the catalogue, or start
          from a category below.
        </p>
        <p>
          <button type="button" className="btn btn--brand" data-search-open>
            Search all tools
          </button>
          <a className="btn btn--ghost" href="/tools/">
            Browse A–Z
          </a>
        </p>
        <h2>Top categories</h2>
        <ul className="chip-row">
          {CATEGORIES.slice(0, 8).map((cat) => (
            <li key={cat.slug}>
              <a className="chip" href={categoryPath(cat.slug)}>
                {cat.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6">
          <a href="/">Go to the homepage →</a>
        </p>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
