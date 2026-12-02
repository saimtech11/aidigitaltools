import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type FitProps = {
  section: Section;
};

export default function Fit({ section }: FitProps) {
  return (
    <>
      <h2>{section.heading}</h2>
      {section.intro && <p className="intro" dangerouslySetInnerHTML={{ __html: inline(section.intro) }} />}
      <div className="fit">
        <div className="fit__col fit__col--yes">
          <h3>Good fit</h3>
          <ul>
            {section.yes?.map((item, index) => (
              <li key={index} dangerouslySetInnerHTML={{ __html: inline(item) }} />
            ))}
          </ul>
        </div>
        <div className="fit__col fit__col--no">
          <h3>Not for you</h3>
          <ul>
            {section.no?.map((item, index) => (
              <li key={index} dangerouslySetInnerHTML={{ __html: inline(item) }} />
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
