import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type TimelineProps = {
  section: Section;
};

type TimelineItem = { when: string; what: string };

export default function Timeline({ section }: TimelineProps) {
  return (
    <>
      <h2>{section.heading}</h2>
      {section.intro && <p className="intro" dangerouslySetInnerHTML={{ __html: inline(section.intro) }} />}
      <ol className="timeline">
        {section.items?.map((item: TimelineItem, index: number) => (
          <li id={`step-${index + 1}`} key={index}>
            {item.when ? <span className="timeline__when">{item.when}</span> : null}
            <span className="timeline__what" dangerouslySetInnerHTML={{ __html: inline(item.what) }} />
          </li>
        ))}
      </ol>
    </>
  );
}
