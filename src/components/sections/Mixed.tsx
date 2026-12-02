import type { Section } from '@/lib/content';
import { inline } from '@/lib/inline';

type MixedProps = {
  section: Section;
};

type Block = { kind: string; text?: string; items?: string[]; head?: string[]; rows?: string[][] };

export default function Mixed({ section }: MixedProps) {
  const blocks = (section.blocks ?? []) as Block[];

  return (
    <>
      <h2>{section.heading}</h2>
      {blocks.map((block, index) => {
        if (block.kind === 'p') {
          return (
            <p
              className="prose"
              key={index}
              dangerouslySetInnerHTML={{ __html: inline(block.text ?? '') }}
            />
          );
        }
        if (block.kind === 'ul') {
          return (
            <ul className="mylist" key={index}>
              {block.items?.map((item, itemIndex) => (
                <li key={itemIndex} dangerouslySetInnerHTML={{ __html: inline(item) }} />
              ))}
            </ul>
          );
        }
        if (block.kind === 'ol') {
          return (
            <ol className="mylist" key={index}>
              {block.items?.map((item, itemIndex) => (
                <li key={itemIndex} dangerouslySetInnerHTML={{ __html: inline(item) }} />
              ))}
            </ol>
          );
        }
        if (block.kind === 'table') {
          return (
            <div className="table-wrap" key={index}>
              <table>
                <thead>
                  <tr>
                    {block.head?.map((cell, cellIndex) => (
                      <th
                        scope="col"
                        key={cellIndex}
                        dangerouslySetInnerHTML={{ __html: inline(cell) }}
                      />
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows?.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) =>
                        cellIndex === 0 ? (
                          <th
                            scope="row"
                            key={cellIndex}
                            dangerouslySetInnerHTML={{ __html: inline(cell) }}
                          />
                        ) : (
                          <td
                            key={cellIndex}
                            dangerouslySetInnerHTML={{ __html: inline(cell) }}
                          />
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return null;
      })}
    </>
  );
}
