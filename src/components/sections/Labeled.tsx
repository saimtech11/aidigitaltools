import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type LabeledProps = {
  section: Section;
};

type LabeledItem = { label: string; text: string };

export default function Labeled({ section }: LabeledProps) {
  return (
    <>
      <h2>{section.heading}</h2>
      {section.intro && <p className="intro" dangerouslySetInnerHTML={{ __html: inline(section.intro) }} />}
      <dl className="labeled">
        {section.items?.map((item: LabeledItem, index: number) => (
          <div key={index}>
            <dt>{item.label}</dt>
            <dd dangerouslySetInnerHTML={{ __html: inline(item.text) }} />
          </div>
        ))}
      </dl>
    </>
  );
}
