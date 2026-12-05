import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE } from '@/config/site';
import {
  allProducts,
  getHubs,
  getProductBySlug,
  otherPlans,
  productPath,
  relatedProducts,
} from '@/lib/catalog';
import { productCrumbs } from '@/lib/crumbs';
import { pageMetadata, pakistaniDescription, pakistaniTitle } from '@/lib/metadata';
import { productGraph, serialise } from '@/lib/schema';
import { waLink } from '@/lib/wa';
import { formatPKR } from '@/lib/format';
import Breadcrumbs from '@/components/Breadcrumbs';
import AnswerBox from '@/components/AnswerBox';
import BrandCard from '@/components/BrandCard';
import BuyBox from '@/components/BuyBox';
import Logo from '@/components/Logo';
import QuickFacts from '@/components/QuickFacts';
import SectionBlock from '@/components/Section';
import Faq from '@/components/Faq';
import PriceBlock from '@/components/PriceBlock';
import Disclaimer from '@/components/Disclaimer';
import StickyBar from '@/components/StickyBar';

type ProductPageProps = {
  params: Promise<{ hub: string; slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await allProducts();
  return products.map((product) => ({
    hub: product.hub_slug,
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { hub, slug } = await params;
  const product = await getProductBySlug(hub, slug);
  if (!product) return {};

  return pageMetadata({
    title: pakistaniTitle(product.seo_title),
    description: pakistaniDescription(product.meta_description),
    path: productPath(product),
    ogImage: `/og/product-${product.id}.png`,
    ogType: 'product',
    pricePkr: product.price_pkr,
    keywords: [
      `${product.brand} price in Pakistan`,
      `${product.brand} Pakistan`,
      'JazzCash',
      'EasyPaisa',
      'pay in PKR',
      'WhatsApp delivery',
      ...(product.intent_map['Local / Roman Urdu'] ?? []),
    ],
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { hub, slug } = await params;
  const product = await getProductBySlug(hub, slug);
  if (!product) notFound();

  const path = productPath(product);
  const url = `${SITE.url}${path}`;
  const crumbs = productCrumbs(product);
  const schema = serialise(productGraph(product, url, crumbs));
  const others = await otherPlans(product, 4);
  const related = await relatedProducts(product, 4);
  const hubs = await getHubs();
  const relatedHubs = [...new Set(related.map((item) => item.hub_slug))]
    .map((slug) => hubs.find((hub) => hub.slug === slug))
    .filter((hub): hub is NonNullable<typeof hub> => Boolean(hub))
    .slice(0, 4);

  const localTerms = product.intent_map['Local / Roman Urdu'] ?? [];
  const compareTerms = product.intent_map['Compare'] ?? [];
  const chips = [...localTerms, ...compareTerms].slice(0, 8).map((term) => {
    const lower = term.toLowerCase();
    const href = /jazzcash|easypaisa|payment|credit card|without|sadapay|nayapay|raast/.test(lower)
      ? '/how-to-pay/'
      : / vs |compare|alternative/.test(lower) && others[0]
        ? productPath(others[0])
        : `/${product.hub_slug}/`;
    return { term, href };
  });

  const orderLink = waLink({
    name: product.name,
    price: product.price_pkr,
    sku: product.sku,
    url,
  });

  return (
    <>
      <meta property="og:type" content="product" />
      {typeof product.price_pkr === 'number' && (
        <>
          <meta property="product:price:amount" content={String(product.price_pkr)} />
          <meta property="product:price:currency" content="PKR" />
        </>
      )}

      <div
        className="wrap product-layout"
        data-pagefind-body
        data-pagefind-meta={`brand:${product.brand}`}
      >
        <div className="product-crumbs">
          <Breadcrumbs items={crumbs} />
        </div>

        <div className="product-head">
          <div className="product-title">
            <Logo slug={product.hub_slug} name={product.hub_name} size={48} />
            <h1>{product.h1}</h1>
          </div>
          <p className="lead">{product.subheadline}</p>
          <AnswerBox answer={product.one_line_answer} />
        </div>

        <aside className="product-side">
          <BuyBox product={product} />
        </aside>

        <article className="product-body">
          <QuickFacts
            price={product.price_pkr === null ? 'Live PKR quote' : formatPKR(product.price_pkr)}
            duration={product.spec.Duration ?? '—'}
            warranty={product.spec.Warranty ?? 'See plan details'}
            type={product.spec.Type ?? '—'}
          />

          {product.sections.map((section, index) => (
            <SectionBlock section={section} key={index} />
          ))}

          {product.faqs && product.faqs.length > 0 && (
            <Faq heading={product.faq_heading ?? 'Frequently asked questions'} faqs={product.faqs} />
          )}

          {others.length > 0 && (
            <section className="ps">
              <h2>Other {product.hub_name} plans</h2>
              <ul className="plan-list">
                {others.map((item) => (
                  <li key={item.id}>
                    <span className="plan-list__name">
                      <Logo slug={item.hub_slug} name={item.hub_name} size={24} />
                      <a href={productPath(item)}>{item.name}</a>
                    </span>
                    <PriceBlock price={item.price_pkr} compact />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {relatedHubs.length > 0 && (
            <section className="ps">
              <h2>People also buy</h2>
              <div className="cat-grid cat-grid--brands">
                {relatedHubs.map((hub) => (
                  <BrandCard
                    hub={{
                      slug: hub.slug,
                      name: hub.name,
                      count: hub.products.length,
                      minPrice: hub.minPrice,
                    }}
                    key={hub.slug}
                  />
                ))}
              </div>
            </section>
          )}

          {chips.length > 0 && (
            <section className="ps">
              <h2>People also search</h2>
              <ul className="term-links">
                {chips.map((chip) => (
                  <li key={chip.term}>
                    <a href={chip.href}>{chip.term}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Disclaimer product={product} />
        </article>
      </div>

      <StickyBar
        productId={product.id}
        productName={product.name}
        pricePkr={product.price_pkr}
        priceLabel={product.price_pkr === null ? 'Live quote' : formatPKR(product.price_pkr)}
        link={orderLink}
      />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
