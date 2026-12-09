import React, { useEffect } from 'react';
import { Job } from '../types/job';
import { CUSTOM_DOMAIN, isEffectiveExpired, normalizeCanonicalUrl } from '../utils/jobUtils';

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  job?: Job;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  canonicalPath = '/',
  job,
  noIndex = false,
  jsonLd = [],
}) => {
  useEffect(() => {
    const fullTitle = title.includes('Careerping') ? title : `${title} | Careerping`;
    document.title = fullTitle;

    const setMetaTag = (attribute: string, name: string, content: string) => {
      let element = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const canonicalUrl = normalizeCanonicalUrl(canonicalPath);

    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', noIndex ? 'noindex, nofollow, noarchive, nosnippet' : 'index, follow');
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', job || jsonLd.some(s => s['@type'] === 'Article') ? 'article' : 'website');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);

    let linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    if (noIndex) {
      linkCanonical.remove();
    } else {
      linkCanonical.setAttribute('href', canonicalUrl);
    }

    // Remove previous dynamic schema tags
    const JOB_SCRIPT_ID = 'careerping-jobposting-schema';
    const EXTRA_SCRIPT_CLASS = 'careerping-dynamic-schema';
    document.getElementById(JOB_SCRIPT_ID)?.remove();
    document.querySelectorAll(`script.${EXTRA_SCRIPT_CLASS}`).forEach(el => el.remove());

    if (job && job.status === 'published' && !isEffectiveExpired(job) && !noIndex) {
      const validThroughDate = job.application_deadline
        ? new Date(
            /^\d{4}-\d{2}-\d{2}$/.test(job.application_deadline)
              ? `${job.application_deadline}T23:59:59Z`
              : job.application_deadline
          ).toISOString()
        : new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString();

      const schema = {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        'title': job.title,
        'description': `<p>${job.description}</p><h3>Responsibilities</h3><ul>${job.responsibilities?.map(r => `<li>${r}</li>`).join('') || ''}</ul>`,
        'datePosted': job.published_at ? new Date(job.published_at).toISOString() : new Date().toISOString(),
        'validThrough': validThroughDate,
        'employmentType': job.employment_type === 'Full-time' ? 'FULL_TIME' : job.employment_type === 'Internship' ? 'INTERN' : 'OTHER',
        'hiringOrganization': {
          '@type': 'Organization',
          'name': job.company,
          'sameAs': job.source_url || CUSTOM_DOMAIN,
        },
        'jobLocation': {
          '@type': 'Place',
          'address': {
            '@type': 'PostalAddress',
            'addressCountry': 'IN',
            'addressLocality': job.location || 'India',
          }
        },
        'directApply': true,
        'url': canonicalUrl
      };

      const scriptElement = document.createElement('script');
      scriptElement.id = JOB_SCRIPT_ID;
      scriptElement.type = 'application/ld+json';
      scriptElement.text = JSON.stringify(schema);
      document.head.appendChild(scriptElement);
    }

    if (!noIndex && jsonLd.length > 0) {
      jsonLd.forEach((schemaObj) => {
        const el = document.createElement('script');
        el.className = EXTRA_SCRIPT_CLASS;
        el.type = 'application/ld+json';
        el.text = JSON.stringify(schemaObj);
        document.head.appendChild(el);
      });
    }

    return () => {
      document.getElementById(JOB_SCRIPT_ID)?.remove();
      document.querySelectorAll(`script.${EXTRA_SCRIPT_CLASS}`).forEach(el => el.remove());
    };
  }, [title, description, canonicalPath, job, noIndex, jsonLd]);

  return null;
};
