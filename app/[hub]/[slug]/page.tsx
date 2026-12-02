import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE } from '@/config/site';
import {
  allProducts,
  getProductBySlug,
  otherPlans,
  productPath,
  relatedProducts,
} from '@/lib/catalog';
import { productCrumbs } from '@/lib/crumbs';
import { pageMetadata } from '@/lib/metadata';
import { productGraph, serialise } from '@/lib/schema';
import { waLink } from '@/lib/wa';
import { formatPKR } from '@/lib/format';
import Breadcrumbs from '@/components/Breadcrumbs';
import AnswerBox from '@/components/AnswerBox';
import BuyBox from '@/components/BuyBox';
import SectionBlock from '@/components/Section';
import Faq from '@/components/Faq';
import ProductCard from '@/components/ProductCard';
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
    title: product.seo_title,
    description: product.meta_description,
    path: productPath(product),
    ogImage: `/og/product-${product.id}.png`,
    ogType: 'product',
    pricePkr: product.price_pkr,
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
  const others = await otherPlans(product, 3);
  const related = await relatedProducts(product, 4);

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
        <div className="product-head">
          <Breadcrumbs items={crumbs} />
          <h1>{product.h1}</h1>
          <p className="lead">{product.subheadline}</p>
          <AnswerBox answer={product.one_line_answer} />
        </div>

        <aside className="product-side">
          <BuyBox product={product} />
        </aside>

        <article className="product-body">
          <figure className="product-media">
            <picture>
              <source
                srcSet={`/images/${product.images[0].file.replace(/\.webp$/, '.avif')}`}
                type="image/avif"
              />
              <img
                src={`/images/${product.images[0].file}`}
                alt={product.images[0].alt}
                width="1214"
                height="750"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </figure>

          {product.sections.map((section, index) => (
            <SectionBlock section={section} key={index} />
          ))}

          {product.faqs && product.faqs.length > 0 && (
            <Faq heading={product.faq_heading ?? 'Frequently asked questions'} faqs={product.faqs} />
          )}

          {others.length > 0 && (
            <section className="more">
              <h2>Other {product.hub_name} plans</h2>
              <div className="grid grid--cards">
                {others.map((item) => (
                  <ProductCard product={item} key={item.id} />
                ))}
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section className="more">
              <h2>People also buy</h2>
              <div className="grid grid--cards">
                {related.map((item) => (
                  <ProductCard product={item} key={item.id} />
                ))}
              </div>
            </section>
          )}

          {chips.length > 0 && (
            <section className="more">
              <h2>People also search</h2>
              <ul className="chip-row">
                {chips.map((chip) => (
                  <li key={chip.term}>
                    <a className="chip" href={chip.href}>
                      {chip.term}
                    </a>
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
