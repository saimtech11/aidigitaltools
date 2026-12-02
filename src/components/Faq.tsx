import { inline } from '@/lib/inline';

type FaqProps = {
  heading?: string;
  faqs: { q: string; a: string }[];
  id?: string;
};

export default function Faq({ heading = 'Frequently asked questions', faqs, id = 'faq' }: FaqProps) {
  return (
    <section className="faq" id={id} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{heading}</h2>
      <div className="faq__list">
        {faqs.map((faq, index) => (
          <details className="faq__item" key={faq.q} open={index === 0}>
            <summary>
              <h3>{faq.q}</h3>
            </summary>
            <div className="faq__a" dangerouslySetInnerHTML={{ __html: inline(faq.a) }} />
          </details>
        ))}
      </div>
    </section>
  );
}
