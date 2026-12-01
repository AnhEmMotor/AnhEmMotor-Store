const TWO_TONE_COLOR_RULES = [
  { keywords: ['đỏ', 'đen'], colors: ['#ef4444', '#111827'] },
  { keywords: ['đỏ', 'trắng'], colors: ['#ef4444', '#ffffff'] },
  { keywords: ['xanh', 'đen', 'dương'], colors: ['#1d4ed8', '#111827'] },
  { keywords: ['xanh', 'đen', 'lá'], colors: ['#10b981', '#111827'] },
  { keywords: ['xanh', 'đen', 'ngọc'], colors: ['#10b981', '#111827'] },
  { keywords: ['xanh', 'đen'], colors: ['#3b82f6', '#111827'] },
  { keywords: ['trắng', 'đen'], colors: ['#ffffff', '#111827'] },
  { keywords: ['bạc', 'đen'], colors: ['#9ca3af', '#111827'] },
  { keywords: ['xám', 'đen'], colors: ['#6b7280', '#111827'] },
];

const SINGLE_COLOR_RULES = [
  { keywords: ['đỏ'], color: '#ef4444' },
  { keywords: ['đen'], color: '#111827' },
  { keywords: ['trắng'], color: '#ffffff' },
  { keywords: ['xanh dương'], color: '#1d4ed8' },
  { keywords: ['xanh lá', 'xanh ngọc'], color: '#10b981' },
  { keywords: ['vàng'], color: '#f59e0b' },
  { keywords: ['bạc'], color: '#9ca3af' },
  { keywords: ['xám'], color: '#6b7280' },
  { keywords: ['cam'], color: '#f97316' },
  { keywords: ['nâu'], color: '#78350f' },
];

const DEFAULT_SWATCH_COLOR = '#e5e7eb';

export const getColorBackground = (label) => {
  const lower = String(label ?? '').toLowerCase();

  const twoTone = TWO_TONE_COLOR_RULES.find((rule) =>
    rule.keywords.every((kw) => lower.includes(kw))
  );
  if (twoTone) {
    return `linear-gradient(135deg, ${twoTone.colors[0]} 50%, ${twoTone.colors[1]} 50%)`;
  }

  const single = SINGLE_COLOR_RULES.find((rule) => rule.keywords.some((kw) => lower.includes(kw)));
  return single ? single.color : DEFAULT_SWATCH_COLOR;
};
