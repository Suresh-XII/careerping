import { describe, it, expect } from 'vitest';
import { INITIAL_JOBS } from '../data/mockJobs';
import { Job } from '../types/job';
import {
  normalizeCanonicalUrl,
  isJobDeadlinePassed,
  isEffectiveExpired,
  isAggregatorUrl,
  isValidHttpsUrl,
  isVerifiedPublicApplyUrl,
  detectRoleDomain,
  sanitizeSlug
} from '../utils/jobUtils';

describe('Careerping Job Core Logic & Rules', () => {
  it('ships zero synthetic seed or 404 mock jobs in public fallback state', () => {
    expect(Array.isArray(INITIAL_JOBS)).toBe(true);
    expect(INITIAL_JOBS.length).toBe(0);
  });

  it('normalizes canonical URLs cleanly to GitHub Pages trailing-slash format', () => {
    expect(normalizeCanonicalUrl('')).toBe('https://careerping.live/');
    expect(normalizeCanonicalUrl('/')).toBe('https://careerping.live/');
    expect(normalizeCanonicalUrl('/about')).toBe('https://careerping.live/about/');
    expect(normalizeCanonicalUrl('/about/')).toBe('https://careerping.live/about/');
    expect(normalizeCanonicalUrl('/guidance/soc-analyst-career-roadmap-india?utm=ref#top')).toBe(
      'https://careerping.live/guidance/soc-analyst-career-roadmap-india/'
    );
    expect(normalizeCanonicalUrl('google-cybersecurity-intern')).toBe(
      'https://careerping.live/google-cybersecurity-intern/'
    );
  });

  it('automatically identifies past application_deadline strings as expired', () => {
    expect(isJobDeadlinePassed('2020-01-01')).toBe(true);
    expect(isJobDeadlinePassed('2099-12-31')).toBe(false);
    expect(isJobDeadlinePassed(undefined)).toBe(false);
    expect(isJobDeadlinePassed('')).toBe(false);

    const pastJob: Pick<Job, 'status' | 'application_deadline'> = {
      status: 'published',
      application_deadline: '2021-05-10'
    };
    const explicitExpiredJob: Pick<Job, 'status' | 'application_deadline'> = {
      status: 'expired',
      application_deadline: '2099-12-31'
    };
    const activeJob: Pick<Job, 'status' | 'application_deadline'> = {
      status: 'published',
      application_deadline: '2099-12-31'
    };

    expect(isEffectiveExpired(pastJob)).toBe(true);
    expect(isEffectiveExpired(explicitExpiredJob)).toBe(true);
    expect(isEffectiveExpired(activeJob)).toBe(false);
  });

  it('enforces direct official corporate portal URLs and flags third-party aggregators', () => {
    expect(isValidHttpsUrl('https://careers.google.com/jobs/results/123')).toBe(true);
    expect(isValidHttpsUrl('http://careers.google.com/jobs/results/123')).toBe(false);
    expect(isValidHttpsUrl('javascript:alert(1)')).toBe(false);

    expect(isAggregatorUrl('https://www.glassdoor.co.in/job-listing/example')).toBe(true);
    expect(isAggregatorUrl('https://in.indeed.com/viewjob?jk=123')).toBe(true);
    expect(isAggregatorUrl('https://www.foundit.in/job/123')).toBe(true);
    expect(isAggregatorUrl('https://www.naukri.com/job-listings-123')).toBe(true);
    expect(isAggregatorUrl('https://jobs.cisco.com/jobs/ProjectDetail/123')).toBe(false);

    expect(isVerifiedPublicApplyUrl('https://jobs.cisco.com/jobs/ProjectDetail/123')).toBe(true);
    expect(isVerifiedPublicApplyUrl('https://www.glassdoor.co.in/job-listing/example')).toBe(false);
    expect(isVerifiedPublicApplyUrl('https://ats.rippling.com/workstreet/jobs?rr_message=job_not_found')).toBe(false);
    expect(isVerifiedPublicApplyUrl('http://insecure.example.com/job')).toBe(false);
  });

  it('routes non-coding roles to the proper role domains rather than SWE boilerplate', () => {
    expect(detectRoleDomain('SOC Analyst L1', 'IT & Software')).toBe('cybersecurity');
    expect(detectRoleDomain('Service Desk Engineer', 'IT & Software')).toBe('it-support');
    expect(detectRoleDomain('Access Control Specialist', 'IT & Software')).toBe('it-support');
    expect(detectRoleDomain('Spark Data Engineer', 'IT & Software')).toBe('data-ai');
    expect(detectRoleDomain('Scientist Engineer SC', 'Government Jobs')).toBe('government-psu');
    expect(detectRoleDomain('Embedded Firmware Engineer', 'Core Engineering')).toBe('core-engineering');
    expect(detectRoleDomain('Software Engineering Intern', 'Internships')).toBe('internship');
    expect(detectRoleDomain('Graduate Software Engineer', 'IT & Software')).toBe('software-engineering');
  });

  it('sanitizes slugs cleanly without trailing dashes or unsafe characters', () => {
    expect(sanitizeSlug('Cisco — Software Engineer (2026)!!')).toBe('cisco-software-engineer-2026');
    expect(sanitizeSlug('  Google / PhD Intern @ Bengaluru ')).toBe('google-phd-intern-bengaluru');
  });

  it('emits JobPosting JSON-LD only for active published non-expired vacancies', () => {
    const createJobSchema = (job: Pick<Job, 'status' | 'application_deadline' | 'title' | 'company' | 'location' | 'slug'>) => {
      if (job.status !== 'published' || isEffectiveExpired(job)) return null;
      return {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        hiringOrganization: { '@type': 'Organization', name: job.company },
        url: normalizeCanonicalUrl(`/${job.slug}`)
      };
    };

    const active = createJobSchema({
      status: 'published',
      application_deadline: '2099-12-31',
      title: 'SOC Analyst',
      company: 'Cisco',
      location: 'Bengaluru',
      slug: 'cisco-soc-analyst'
    });
    expect(active).not.toBeNull();
    expect(active?.url).toBe('https://careerping.live/cisco-soc-analyst/');

    const expiredByDeadline = createJobSchema({
      status: 'published',
      application_deadline: '2020-01-01',
      title: 'Old Job',
      company: 'Acme',
      location: 'Pune',
      slug: 'acme-old-job'
    });
    expect(expiredByDeadline).toBeNull();
  });
});
