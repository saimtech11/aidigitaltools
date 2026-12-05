import type { Metadata, Viewport } from 'next';
import '@/styles/tokens.css';
import '@/styles/global.css';
import '@/styles/components.css';
import '@/styles/reference.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingWa from '@/components/FloatingWa';
import { CATEGORIES } from '@/config/categories';
import { SITE } from '@/config/site';
import { allProducts, getHubs } from '@/lib/catalog';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'AI Digital Tools – ChatGPT, Canva, Netflix & More in Pakistan',
    template: '%s',
  },
  description:
    'ChatGPT Plus, Canva Pro, CapCut, Netflix & 260+ tools in Pakistan. Pay in PKR via JazzCash/EasyPaisa, no card needed. WhatsApp delivery.',
  applicationName: SITE.name,
  keywords: [
    'AI tools Pakistan',
    'ChatGPT price in Pakistan',
    'Canva Pro Pakistan',
    'Netflix Pakistan',
    'JazzCash',
    'EasyPaisa',
    'pay in PKR',
    'WhatsApp delivery',
  ],
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'en_PK',
    title: 'AI Digital Tools – ChatGPT, Canva, Netflix & More in Pakistan',
    description:
      'ChatGPT Plus, Canva Pro, CapCut, Netflix & 260+ tools in Pakistan. Pay in PKR via JazzCash/EasyPaisa, no card needed. WhatsApp delivery.',
    url: `${SITE.url}/`,
    images: [{ url: '/og/home.png', width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Digital Tools – ChatGPT, Canva, Netflix & More in Pakistan',
    description:
      'ChatGPT Plus, Canva Pro, CapCut, Netflix & 260+ tools in Pakistan. Pay in PKR via JazzCash/EasyPaisa, no card needed. WhatsApp delivery.',
    images: ['/og/home.png'],
  },
  other: {
    'geo.region': 'PK',
    'geo.placename': 'Pakistan',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: SITE.colors.theme,
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme')||'system',d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.dataset.theme=d?'dark':'light';e.dataset.themeChoice=t;e.dataset.currency=localStorage.getItem('currency')==='USD'?'USD':'PKR';}catch(_){}})();`;

const analyticsScript = SITE.ga4
  ? `(function () {
  var ga4 = ${JSON.stringify(SITE.ga4)};
  var clarity = ${JSON.stringify(SITE.clarity)};
  var started = false;
  function load() {
    if (started) return;
    started = true;
    if (ga4) {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ga4;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', ga4, { anonymize_ip: true });
    }
    if (clarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', clarity);
    }
  }
  ['pointerdown', 'keydown', 'scroll'].forEach(function (evt) {
    window.addEventListener(evt, load, { once: true, passive: true });
  });
  setTimeout(load, 3000);
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href*="wa.me"]');
    if (!link || !window.gtag) return;
    window.gtag('event', 'generate_lead', {
      item_id: link.getAttribute('data-item-id') || undefined,
      item_name: link.getAttribute('data-item-name') || undefined,
      value: Number(link.getAttribute('data-value')) || undefined,
      currency: 'PKR',
    });
  });
})();`
  : '';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await allProducts();
  const hubs = await getHubs();

  const counts: Record<string, number> = {};
  for (const product of products) {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
  }

  return (
    <html lang="en-PK">
      <head>
        <link
          rel="preload"
          href="/fonts/inter-latin-wght.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/sora-600.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header
          categories={CATEGORIES.map((category) => ({
            slug: category.slug,
            label: category.label,
          }))}
          counts={counts}
          brands={hubs.map((hub) => ({
            slug: hub.slug,
            name: hub.name,
            category: hub.category,
            count: hub.products.length,
          }))}
          productCount={products.length}
          hubCount={hubs.length}
        />
        <main id="main">{children}</main>
        <Footer />
        <FloatingWa />
        {analyticsScript && <script dangerouslySetInnerHTML={{ __html: analyticsScript }} />}
      </body>
    </html>
  );
}
