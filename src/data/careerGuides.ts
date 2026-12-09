import rawGuides from './careerGuides.json';

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  checklist?: string[];
  comparisonTable?: GuideTable;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface CareerGuide {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  category: string;
  categoryLink: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  authorName: string;
  authorRole: string;
  authorBio: string;
  intro: string[];
  sections: GuideSection[];
  faqs: GuideFaq[];
}

export const CAREER_GUIDES: CareerGuide[] = rawGuides as CareerGuide[];

export function getGuideBySlug(slug: string): CareerGuide | undefined {
  const clean = (slug || '').toLowerCase().trim().replace(/\/+$/, '');
  return CAREER_GUIDES.find((g) => g.slug === clean);
}
