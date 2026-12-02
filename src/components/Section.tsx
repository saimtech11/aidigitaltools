import type { ComponentType } from 'react';
import type { Section as SectionType } from '@/lib/content';
import Text from './sections/Text';
import Bullets from './sections/Bullets';
import Labeled from './sections/Labeled';
import Fit from './sections/Fit';
import Timeline from './sections/Timeline';
import Myths from './sections/Myths';
import TableSection from './sections/TableSection';
import Mixed from './sections/Mixed';

type SectionProps = {
  section: SectionType;
};

const components: Record<SectionType['type'], ComponentType<SectionProps>> = {
  text: Text,
  bullets: Bullets,
  labeled: Labeled,
  fit: Fit,
  timeline: Timeline,
  myths: Myths,
  table: TableSection,
  glossary: Labeled,
  mixed: Mixed,
};

export default function Section({ section }: SectionProps) {
  const Component = components[section.type] ?? Text;

  return (
    <section className="ps">
      <Component section={section} />
    </section>
  );
}
