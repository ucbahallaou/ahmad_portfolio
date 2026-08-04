export const CATEGORIES = {
  software: { label: 'Software', color: '#4C6EF5' },
  'data-engineering': { label: 'Data engineering', color: '#0CA678' },
  'data-science': { label: 'Agentic AI', color: '#7048E8' },
  analytics: { label: 'Analytics', color: '#E8590C' },
  'business-intelligence': { label: 'Business intelligence', color: '#C2255C' },
} as const;

export type CategoryId = keyof typeof CATEGORIES;

export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];
