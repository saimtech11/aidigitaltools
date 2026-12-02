import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type TableSectionProps = {
  section: Section;
};

export default function TableSection({ section }: TableSectionProps) {
  return (
    <>
      <h2>{section.heading}</h2>
      {section.intro && <p className="intro" dangerouslySetInnerHTML={{ __html: inline(section.intro) }} />}
      <div className="table-wrap">
        <table>
          <caption>{section.heading}</caption>
          <thead>
            <tr>
              {section.head?.map((cell, index) => (
                <th scope="col" key={index} dangerouslySetInnerHTML={{ __html: inline(cell) }} />
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows?.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th scope="row" key={index} dangerouslySetInnerHTML={{ __html: inline(cell) }} />
                  ) : (
                    <td key={index} dangerouslySetInnerHTML={{ __html: inline(cell) }} />
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {section.note && <p className="note" dangerouslySetInnerHTML={{ __html: inline(section.note) }} />}
    </>
  );
}
