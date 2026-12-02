import { CATEGORIES } from '@/config/categories';
import { SITE } from '@/config/site';
import type { Hub } from '@/lib/catalog';
import { waGeneric } from '@/lib/wa';

type FooterProps = {
  hubs: Hub[];
};

export default function Footer({ hubs }: FooterProps) {
  const topHubs = [...hubs]
    .sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name))
    .slice(0, 20);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="site-footer__grid">
          <div>
            <h2>Shop by category</h2>
            <ul>
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <a href={`/category/${cat.slug}/`}>{cat.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>Popular brands</h2>
            <ul>
              {topHubs.map((hub) => (
                <li key={hub.slug}>
                  <a href={`/${hub.slug}/`}>{hub.name} price in Pakistan</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>Help &amp; policies</h2>
            <ul>
              <li>
                <a href="/how-to-pay/">How to pay</a>
              </li>
              <li>
                <a href="/warranty-policy/">Warranty &amp; replacement</a>
              </li>
              <li>
                <a href="/faq/">FAQ</a>
              </li>
              <li>
                <a href="/about/">About us</a>
              </li>
              <li>
                <a href="/contact/">Contact</a>
              </li>
              <li>
                <a href="/privacy-policy/">Privacy policy</a>
              </li>
              <li>
                <a href="/terms/">Terms of service</a>
              </li>
            </ul>
          </div>

          <div>
            <h2>Order on WhatsApp</h2>
            <p className="small muted">
              Message us with the plan you want. We confirm the price, share payment details and deliver on
              WhatsApp.
            </p>
            <p className="small">
              <a href={waGeneric()} rel="noopener">
                {SITE.whatsappDisplay}
              </a>
            </p>
            <p className="small muted">Pay with {SITE.payments.join(' · ')}.</p>
          </div>
        </div>

        <div className="site-footer__legal">
          <span>
            © {year} {SITE.name}. Prices in PKR; USD figures are approximate.
          </span>
          <span>Independent reseller — brand names belong to their respective owners.</span>
        </div>
      </div>
    </footer>
  );
}
