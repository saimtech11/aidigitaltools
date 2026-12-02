import { waGeneric } from '@/lib/wa';
import WaIcon from './WaIcon';

export default function FloatingWa() {
  return (
    <a
      className="wa-float"
      href={waGeneric()}
      rel="noopener"
      aria-label="Chat with AI Digital Tools on WhatsApp"
    >
      <WaIcon size={24} />
    </a>
  );
}
