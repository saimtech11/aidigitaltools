import type { IconName } from '@/components/Icon';

export const CATEGORY_ICONS: Record<string, IconName> = {
  'ai-chat-assistants': 'sparkles',
  'ai-video-image': 'video',
  'ai-voice-music': 'mic',
  'ai-productivity': 'layers',
  'ai-api-credits': 'key',
  'developer-tools': 'code',
  'design-editing': 'palette',
  'streaming-entertainment': 'tv',
  'vpn-security': 'shield',
  'online-learning': 'graduation',
  'software-cloud': 'cloud',
  'social-growth': 'megaphone',
  'esim-travel': 'plane',
};

export function categoryIcon(slug: string): IconName {
  return CATEGORY_ICONS[slug] ?? 'sparkles';
}
