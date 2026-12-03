import { CATEGORIES } from '@/config/categories';
import { SITE } from '@/config/site';
import { waGeneric } from '@/lib/wa';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="site-footer__grid">
          <div>
            <h2>Categories</h2>
            <ul>
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <a href={`/category/${cat.slug}/`}>{cat.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>Explore</h2>
            <ul>
              <li>
                <a href="/price-list/">Full price list</a>
              </li>
              <li>
                <a href="/compare/">Compare plans</a>
              </li>
              <li>
                <a href="/category/ai-chat-assistants/">All categories</a>
              </li>
              <li>
                <a href="/blog/">Blog &amp; guides</a>
              </li>
              <li>
                <a href="/tools/">All tools A–Z</a>
              </li>
              <li>
                <a href="/tools/#hubs">All brands</a>
              </li>
            </ul>
          </div>

          <div>
            <h2>Trust &amp; support</h2>
            <ul>
              <li>
                <a href="/how-to-pay/">How to pay</a>
              </li>
              <li>
                <a href="/warranty-policy/">Warranty &amp; replacement</a>
              </li>
              <li>
                <a href="/faq/">FAQs</a>
              </li>
              <li>
                <a href="/about/">About</a>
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
            <h2>About AI Digital Tools</h2>
            <p className="small muted">
              An independent reseller of AI tools and digital subscriptions in Pakistan. Fixed PKR
              prices, local wallets, and delivery on WhatsApp.
            </p>
            <p className="small">
              <a href={waGeneric()} rel="noopener noreferrer">
                WhatsApp: {SITE.whatsappDisplay}
              </a>
            </p>
            <p className="small muted">Pay with {SITE.payments.join(' · ')}.</p>
          </div>
        </div>

        <div className="site-footer__legal">
          <span>
            © {year} {SITE.name}. Prices in PKR; USD figures are approximate.
          </span>
          <span>
            AI Digital Tools is an independent reseller and is not affiliated with or endorsed by
            OpenAI, Google, Anthropic, xAI, Adobe, Netflix or any other brand owner. All trademarks
            belong to their owners.
          </span>
        </div>
      </div>
    </footer>
  );
}
