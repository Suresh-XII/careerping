import { Job, JobCategory } from '../types/job';
import domainTemplates from '../data/domainTemplates.json';

export const CUSTOM_DOMAIN = 'https://careerping.live';

export type RoleDomainKey = keyof typeof domainTemplates;

export const AGGREGATOR_DOMAINS = [
  'indeed.',
  'glassdoor.',
  'foundit.',
  'naukri.',
  'shine.',
  'monster.',
  'timesjobs.',
  'apna.',
  'workindia.',
  'freshersworld.',
  'internshala.'
];

export const CAREERPING_EDITORIAL_TEAM = {
  deskName: 'Careerping Research & Verification Desk',
  location: 'Bengaluru, Karnataka, India',
  reviewUrl: '/about/#editorial-standards',
  leadReviewer: 'R. Karthik, Lead Technical & Career Editor',
  verificationPolicy:
    'Every notice is cross-checked against corporate ATS domains (Workday, Greenhouse, Lever, Taleo) or official company/government career portals prior to publication.'
};

/**
 * Produces canonical URLs aligned with GitHub Pages trailing-slash resolution.
 * Root returns https://careerping.live/; all sub-routes return https://careerping.live/<path>/
 */
export function normalizeCanonicalUrl(canonicalPath = ''): string {
  const clean = (canonicalPath || '').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') {
    return `${CUSTOM_DOMAIN}/`;
  }
  const stripped = clean.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!stripped) return `${CUSTOM_DOMAIN}/`;
  return `${CUSTOM_DOMAIN}/${stripped}/`;
}

/**
 * Checks whether an application_deadline string (YYYY-MM-DD or ISO) has already passed.
 */
export function isJobDeadlinePassed(deadlineDateStr?: string | null): boolean {
  if (!deadlineDateStr || typeof deadlineDateStr !== 'string' || !deadlineDateStr.trim()) {
    return false;
  }
  const trimmed = deadlineDateStr.trim();
  // Treat YYYY-MM-DD dates as valid until end of that day UTC
  const parsedStr = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T23:59:59Z` : trimmed;
  const deadlineMs = new Date(parsedStr).getTime();
  if (Number.isNaN(deadlineMs)) return false;
  return deadlineMs < Date.now();
}

/**
 * True when status is explicitly 'expired' OR its application deadline is in the past.
 */
export function isEffectiveExpired(job: Pick<Job, 'status' | 'application_deadline'>): boolean {
  return job.status === 'expired' || isJobDeadlinePassed(job.application_deadline);
}

/**
 * Word count helper stripping markdown/HTML syntax cleanly.
 */
export function countWords(text?: string | null): number {
  if (!text) return 0;
  const cleaned = text
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(' ').length;
}

/**
 * Computes total editorial words across a job's body arrays and description.
 */
export function calculateJobContentWords(parts: {
  description?: string;
  responsibilities?: string[];
  required_skills?: string[];
  eligibility?: string[];
  selection_process?: string[];
}): number {
  const combined = [
    parts.description || '',
    ...(parts.responsibilities || []),
    ...(parts.required_skills || []),
    ...(parts.eligibility || []),
    ...(parts.selection_process || [])
  ].join(' ');
  return countWords(combined);
}

/**
 * Classifies a listing into the right technical domain using title keywords + category,
 * ensuring IT Support, SOC, Data/AI, Internships, or Hardware roles never receive wrong boilerplate.
 */
export function detectRoleDomain(title: string, category?: JobCategory | string): RoleDomainKey {
  const t = (title || '').toLowerCase();
  const c = (category || '').toLowerCase();

  if (
    t.includes('soc') ||
    t.includes('cyber') ||
    t.includes('security') ||
    t.includes('infosec') ||
    t.includes('vapt') ||
    t.includes('penetration') ||
    c.includes('cyber')
  ) {
    return 'cybersecurity';
  }

  if (
    t.includes('helpdesk') ||
    t.includes('service desk') ||
    t.includes('it administrator') ||
    t.includes('access control') ||
    t.includes('monitoring engineer') ||
    t.includes('supportability') ||
    t.includes('application support') ||
    t.includes('technical support') ||
    t.includes('support engineer')
  ) {
    return 'it-support';
  }

  if (
    t.includes('data') ||
    t.includes('spark') ||
    t.includes('analytics') ||
    t.includes('machine learning') ||
    t.includes('ai engineer') ||
    t.includes('etl')
  ) {
    return 'data-ai';
  }

  if (c.includes('government') || t.includes('isro') || t.includes('drdo') || t.includes('scientist')) {
    return 'government-psu';
  }

  if (c.includes('banking') || t.includes('bank') || t.includes('fintech')) {
    return 'banking-finance';
  }

  if (t.includes('intern') || c.includes('internship')) {
    return 'internship';
  }

  if (
    c.includes('core engineering') ||
    t.includes('embedded') ||
    t.includes('autosar') ||
    t.includes('firmware') ||
    t.includes('vlsi')
  ) {
    return 'core-engineering';
  }

  return 'software-engineering';
}

export function getDomainTemplate(title: string, category?: JobCategory | string) {
  const key = detectRoleDomain(title, category);
  return {
    key,
    ...domainTemplates[key]
  };
}

/**
 * Detects third-party job aggregator URLs so direct official employer URL rules are enforced.
 */
export function isAggregatorUrl(url: string): boolean {
  try {
    const host = new URL(url.trim()).hostname.toLowerCase();
    return AGGREGATOR_DOMAINS.some(domain => host.includes(domain));
  } catch {
    return false;
  }
}

export function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isVerifiedPublicApplyUrl(url?: string): boolean {
  if (!url || !isValidHttpsUrl(url)) return false;
  if (isAggregatorUrl(url)) return false;
  const lower = url.toLowerCase();
  if (
    lower.includes('job_not_found') ||
    lower.includes('errorpages/404') ||
    lower.includes('/404')
  ) {
    return false;
  }
  return true;
}

export function sanitizeSlug(raw: string, maxLen = 50): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/, '');
  return cleaned;
}

export function extractSourceHost(url?: string): string {
  if (!url) return 'Official Employer Portal';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Official Employer Portal';
  }
}

export function formatCategoryPath(category: string): string {
  return `/category/${category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}/`;
}
