import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Terminal,
  GraduationCap,
  ShieldAlert,
  Laptop,
  Landmark,
  Home,
  ArrowRight,
  FileText,
  Clock,
  Cpu,
  ShieldCheck,
  BookOpen
} from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { JobCard } from '../components/JobCard';
import { HeroSearch } from '../components/HeroSearch';
import { SEOHead } from '../components/SEOHead';
import { CAREER_GUIDES } from '../data/careerGuides';
import { CUSTOM_DOMAIN, isEffectiveExpired } from '../utils/jobUtils';

export const HomePage: React.FC = () => {
  const { jobs } = useJobs();

  // Only genuine active published vacancies (excluding passed deadlines)
  const activePublishedJobs = jobs.filter(
    (j) => j.status === 'published' && !isEffectiveExpired(j)
  );

  const featuredJobs = activePublishedJobs.filter((j) => j.featured).slice(0, 4);
  const latestJobs = activePublishedJobs.slice(0, 6);
  const itAndCyberJobs = activePublishedJobs
    .filter((j) => j.category === 'IT & Software' || j.category === 'Cybersecurity')
    .slice(0, 4);
  const internshipAndFresherJobs = activePublishedJobs
    .filter(
      (j) =>
        j.category === 'Internships' ||
        j.category === 'Freshers' ||
        j.employment_type === 'Internship' ||
        j.title.toLowerCase().includes('intern')
    )
    .slice(0, 4);

  const countFor = (cat: string) =>
    activePublishedJobs.filter((j) => j.category === cat).length;

  const formatCategoryCount = (count: number) => {
    if (count === 0) return 'Explore Track';
    if (count === 1) return '1 Active Role';
    return `${count} Active Roles`;
  };

  const categories = [
    { name: 'IT & Software', icon: Terminal, count: formatCategoryCount(countFor('IT & Software')), path: '/category/it-software/', color: 'from-blue-500 to-indigo-600' },
    { name: 'Cybersecurity', icon: ShieldAlert, count: formatCategoryCount(countFor('Cybersecurity')), path: '/category/cybersecurity/', color: 'from-teal-500 to-emerald-600' },
    { name: 'Freshers', icon: GraduationCap, count: formatCategoryCount(countFor('Freshers')), path: '/category/freshers/', color: 'from-purple-500 to-violet-600' },
    { name: 'Internships', icon: Sparkles, count: formatCategoryCount(countFor('Internships')), path: '/category/internships/', color: 'from-amber-500 to-orange-600' },
    { name: 'Remote / WFH', icon: Home, count: formatCategoryCount(countFor('Work From Home')), path: '/category/work-from-home/', color: 'from-cyan-500 to-blue-600' },
    { name: 'Govt & PSU', icon: Landmark, count: formatCategoryCount(countFor('Government Jobs')), path: '/category/government-jobs/', color: 'from-rose-500 to-red-600' },
    { name: 'Banking & Finance', icon: Laptop, count: formatCategoryCount(countFor('Banking & Finance')), path: '/category/banking-finance/', color: 'from-emerald-600 to-teal-700' },
    { name: 'Core Engineering', icon: Cpu, count: formatCategoryCount(countFor('Core Engineering')), path: '/category/core-engineering/', color: 'from-slate-600 to-navy-700' },
  ];

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Careerping',
    url: `${CUSTOM_DOMAIN}/`,
    description: 'Verified Indian job vacancy bulletins, official ATS portal links, and technical interview preparation guides.'
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Careerping',
    url: `${CUSTOM_DOMAIN}/`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      url: `${CUSTOM_DOMAIN}/contact/`
    },
    areaServed: 'IN',
    location: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Bengaluru',
        addressRegion: 'Karnataka',
        addressCountry: 'IN'
      }
    }
  };

  return (
    <div>
      <SEOHead
        title="Verified Job Vacancies & Career Roadmaps in India - Careerping"
        description="Careerping publishes audited tech, cybersecurity, fresher, internship, and public-sector job openings across India alongside detailed preparation guides and direct corporate portal links."
        canonicalPath="/"
        jsonLd={[websiteSchema, organizationSchema]}
      />

      {/* Hero Section with Search */}
      <HeroSearch />

      {/* Section 2: All 8 Category Shortcuts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={cat.path}
                className="bg-white rounded-2xl p-4 shadow-md hover:shadow-xl transition-all border border-slate-100 flex items-center gap-3.5 group hover:-translate-y-0.5"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-navy-800 group-hover:text-teal-600 transition-colors truncate">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-slate-400 block">{cat.count}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 3: Latest Active Job Vacancies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal-600 uppercase tracking-wider mb-1">
              <Clock className="w-4 h-4" /> Audited &amp; Active Notices
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-800">
              Latest Verified Job Vacancies
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Every listing includes role-specific eligibility analysis, preparation focus areas, and direct corporate career portal links
            </p>
          </div>
          <Link
            to="/latest-jobs/"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-teal-600 hover:text-teal-700"
          >
            View all ({activePublishedJobs.length}) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/latest-jobs/"
            className="inline-flex items-center justify-center w-full py-3 px-4 rounded-xl bg-navy-700 text-white font-semibold text-sm hover:bg-navy-800"
          >
            View all {activePublishedJobs.length} Vacancies
          </Link>
        </div>
      </section>

      {/* Section 4: Featured Opportunities */}
      {featuredJobs.length > 0 && (
        <section className="bg-slate-50 border-y border-slate-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Editor&apos;s Priority Picks
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-800">
                  Featured High-Impact Opportunities
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} featuredHighlight={true} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 5: Software, Cloud & Cybersecurity Openings */}
      {itAndCyberJobs.length > 0 && (
        <section className="bg-navy-900 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-xs font-bold text-teal-400 uppercase tracking-wider block mb-1">
                  Specialized Technical Tracks
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  IT, Software &amp; Cybersecurity Openings
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  SOC Analysts, Incident Response, Cloud Developers, and Infrastructure Specialists
                </p>
              </div>
              <Link
                to="/category/cybersecurity/"
                className="inline-flex items-center gap-1 text-sm font-bold text-teal-400 hover:text-teal-300"
              >
                Explore Cybersecurity <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {itAndCyberJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 6: Student Internships & Entry-Level Openings */}
      {internshipAndFresherJobs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-bold text-amber-600 uppercase tracking-wider block mb-1">
                University Students &amp; Early Career
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-800">
                Verified Internships &amp; Campus Tracks
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Direct corporate student programs and early-career openings across India
              </p>
            </div>
            <Link
              to="/category/internships/"
              className="inline-flex items-center gap-1 text-sm font-bold text-teal-600 hover:text-teal-700"
            >
              All Internships <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {internshipAndFresherJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      {/* Section 7: In-Depth Editorial Career Guides */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold text-teal-600 uppercase tracking-wider block mb-1">
                In-Depth Preparation Library
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-800">
                Career Guides &amp; Technical Interview Blueprints
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-2xl">
                Comprehensive, peer-reviewed guides authored by our Bengaluru verification desk to help you clear ATS screens, SOC labs, and PSU exams.
              </p>
            </div>
            <Link
              to="/guidance/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              All 6 Guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CAREER_GUIDES.slice(0, 6).map((guide) => (
              <div
                key={guide.slug}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold mb-3">
                    <span className="text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                      {guide.category}
                    </span>
                    <span className="text-slate-400">{guide.readTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-navy-800 mb-2 leading-snug">
                    <Link to={`/guidance/${guide.slug}/`} className="hover:text-teal-600">
                      {guide.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                    {guide.description}
                  </p>
                </div>
                <Link
                  to={`/guidance/${guide.slug}/`}
                  className="text-xs font-bold text-teal-600 hover:text-teal-800 inline-flex items-center gap-1 pt-2 border-t border-slate-100"
                >
                  Read complete guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Editorial Verification Methodology */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-3xl border border-surface-border p-8 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-teal-600" /> Careerping Editorial &amp; Safety Standards
            </div>
            <h2 className="text-2xl font-extrabold text-navy-800">
              How Our Bengaluru Research Desk Verifies Every Listing
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Unlike automated scrapers that blindly mirror expired ads or paid consultancy traps, every opening published on Careerping undergoes domain verification against official corporate ATS portals, reaches only active HTTPS application routes, and is paired with tailored interview preparation notes before appearing in our live catalog.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs font-bold">
              <Link to="/about/#editorial-standards" className="text-teal-700 hover:underline inline-flex items-center gap-1">
                <FileText className="w-4 h-4" /> Read Our 5-Step SOP
              </Link>
              <Link to="/guidance/" className="text-teal-700 hover:underline inline-flex items-center gap-1">
                <BookOpen className="w-4 h-4" /> Browse Preparation Hub
              </Link>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-3 text-xs text-slate-700">
            <h3 className="font-bold text-navy-800 text-sm">Our Candidate Guarantees</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0"></span>
                <span><strong>Zero Resumes Stored:</strong> Apply directly on corporate sites without intermediary tracking.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0"></span>
                <span><strong>Zero Candidate Fees:</strong> Always 100% free with transparent anti-fraud guidance.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0"></span>
                <span><strong>Active Deadline Curation:</strong> Past-due vacancies are closed automatically.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Safety & Anti-Fraud Guarantee Banner */}
      <section className="bg-teal-500 text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-xl font-bold">100% Free Service for Indian Job Seekers</h3>
            <p className="text-teal-100 text-xs max-w-xl">
              Careerping never accepts candidate fees or registration payments. Every verified vacancy links straight to official employer hiring domains.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/about/"
              className="px-5 py-2.5 rounded-xl bg-white text-teal-700 font-bold text-xs hover:bg-teal-50 shadow-sm transition-all"
            >
              How Careerping Works
            </Link>
            <Link
              to="/disclaimer/"
              className="px-5 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 border border-teal-400 transition-all"
            >
              Fraud Warning
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
