import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type MythsProps = {
  section: Section;
};

type MythItem = { myth: string; fact: string };

export default function Myths({ section }: MythsProps) {
  return (
    <>
      <h2>{section.heading}</h2>
      {section.intro && <p className="intro" dangerouslySetInnerHTML={{ __html: inline(section.intro) }} />}
      <dl className="myths">
        {section.items?.map((item: MythItem, index: number) => (
          <div key={index}>
            <dt>
              <span className="myths__tag">Myth</span>
              {item.myth}
            </dt>
            <dd>
              <span className="myths__tag myths__tag--fact">Reality</span>
              <span dangerouslySetInnerHTML={{ __html: inline(item.fact) }} />
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
