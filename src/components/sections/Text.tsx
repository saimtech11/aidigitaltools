import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type TextProps = {
  section: Section;
};

export default function Text({ section }: TextProps) {
  return (
    <>
      <h2>{section.heading}</h2>
      {section.intro && <p className="intro" dangerouslySetInnerHTML={{ __html: inline(section.intro) }} />}
      <div className="prose">
        {section.paragraphs?.map((paragraph, index) => (
          <p key={index} dangerouslySetInnerHTML={{ __html: inline(paragraph) }} />
        ))}
      </div>
    </>
  );
}
