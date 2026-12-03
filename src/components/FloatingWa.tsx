import { waGeneric } from '@/lib/wa';
import WaIcon from './WaIcon';

export default function FloatingWa() {
  return (
    <a
      className="wa-float"
      href={waGeneric()}
      rel="noopener noreferrer"
      aria-label="Chat with AI Digital Tools on WhatsApp"
    >
      <WaIcon size={22} />
      <span>Chat with us</span>
    </a>
  );
}
