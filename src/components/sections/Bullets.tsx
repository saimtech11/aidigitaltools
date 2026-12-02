import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type BulletsProps = {
  section: Section;
};

export default function Bullets({ section }: BulletsProps) {
  return (
    <>
      <h2>{section.heading}</h2>
      {section.intro && <p className="intro" dangerouslySetInnerHTML={{ __html: inline(section.intro) }} />}
      <ul className="mylist">
        {section.items?.map((item: string, index: number) => (
          <li key={index} dangerouslySetInnerHTML={{ __html: inline(item) }} />
        ))}
      </ul>
      {section.note && (
        <p className="note small muted" dangerouslySetInnerHTML={{ __html: inline(section.note) }} />
      )}
    </>
  );
}
