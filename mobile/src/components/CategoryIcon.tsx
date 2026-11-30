import { Droplets, Filter, Gauge, GlassWater, Wrench, Zap, type LucideIcon } from 'lucide-react-native';

export const CATEGORY_META: Record<string, { icon: LucideIcon; tint: [string, string]; short: string }> = {
  'ro-purifiers': { icon: Droplets, tint: ['#E0F7FF', '#BAE6FD'], short: 'RO' },
  'uv-uf-purifiers': { icon: Zap, tint: ['#EDE9FE', '#DDD6FE'], short: 'UV/UF' },
  'water-dispensers': { icon: GlassWater, tint: ['#DCFCE7', '#BBF7D0'], short: 'Dispensers' },
  pumps: { icon: Gauge, tint: ['#FEF3C7', '#FDE68A'], short: 'Pumps' },
  filters: { icon: Filter, tint: ['#FCE7F3', '#FBCFE8'], short: 'Filters' },
  spares: { icon: Wrench, tint: ['#E2E8F0', '#CBD5E1'], short: 'Spares' },
};

export function categoryMeta(id?: string) {
  return CATEGORY_META[id ?? ''] ?? CATEGORY_META['ro-purifiers'];
}
