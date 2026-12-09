import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  Calendar,
  UserCheck,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  AlertTriangle,
  HelpCircle
} from 'lucide-react';
import { getGuideBySlug, CAREER_GUIDES } from '../data/careerGuides';
import { SEOHead } from '../components/SEOHead';
import { CUSTOM_DOMAIN } from '../utils/jobUtils';

export const GuideArticlePage: React.FC = () => {
  const { guideSlug } = useParams<{ guideSlug: string }>();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [guideSlug]);

  const guide = guideSlug ? getGuideBySlug(guideSlug) : undefined;

  if (!guide) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <SEOHead
          title="Career Guide Not Found"
          description="The requested career preparation guide does not exist on Careerping."
          canonicalPath="/guidance/"
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-navy-800 mb-2">Career Guide Not Found</h1>
        <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
          Explore all verified career roadmaps, ATS resume blueprints, and interview guides inside the Career Guidance Hub.
        </p>
        <Link
          to="/guidance/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 text-white font-semibold text-sm hover:bg-teal-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Career Guidance Hub
        </Link>
      </div>
    );
  }

  const canonicalPath = `/guidance/${guide.slug}/`;
  const canonicalUrl = `${CUSTOM_DOMAIN}${canonicalPath}`;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: `${guide.publishedAt}T09:00:00Z`,
    dateModified: `${guide.updatedAt}T09:00:00Z`,
    author: {
      '@type': 'Person',
      name: guide.authorName,
      jobTitle: guide.authorRole,
      url: `${CUSTOM_DOMAIN}/about/`
    },
    publisher: {
      '@type': 'Organization',
      name: 'Careerping',
      url: `${CUSTOM_DOMAIN}/`
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    }
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }))
  };

  const relatedGuides = CAREER_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <div className="min-h-screen pb-20">
      <SEOHead
        title={guide.metaTitle}
        description={guide.description}
        canonicalPath={canonicalPath}
        jsonLd={[articleSchema, faqSchema]}
      />

      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-surface-border py-3">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center text-xs text-slate-500 space-x-2">
            <Link to="/" className="hover:text-navy-700">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <Link to="/guidance/" className="hover:text-navy-700">Career Guidance</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-700 font-semibold truncate max-w-xs sm:max-w-md">{guide.title}</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Hero Header */}
        <header className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-teal-50 text-teal-700 border border-teal-200">
              <BookOpen className="w-3.5 h-3.5" /> {guide.category}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold">
              <Clock className="w-3.5 h-3.5" /> {guide.readTime}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold">
              <Calendar className="w-3.5 h-3.5" /> Updated {guide.updatedAt}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-navy-800 leading-tight">
            {guide.title}
          </h1>

          {/* Author E-E-A-T Attribution */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-navy-700 text-teal-300 font-bold flex items-center justify-center flex-shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-navy-800">
                  Authored by {guide.authorName} — <span className="text-teal-700">{guide.authorRole}</span>
                </p>
                <p className="text-slate-600 mt-0.5 leading-relaxed">{guide.authorBio}</p>
              </div>
            </div>
            <Link
              to="/about/#editorial-standards"
              className="text-teal-700 font-bold underline whitespace-nowrap self-start sm:self-center"
            >
              Editorial Standards →
            </Link>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed pt-2">
            {guide.intro.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </header>

        {/* Guide Sections */}
        {guide.sections.map((section) => (
          <section key={section.heading} className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy-800 border-b border-slate-100 pb-3">
              {section.heading}
            </h2>

            {section.paragraphs && (
              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
              </div>
            )}

            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                {section.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-teal-500 mt-2 flex-shrink-0"></span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.comparisonTable && (
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs sm:text-sm text-slate-700">
                  <thead className="bg-navy-800 text-white font-bold">
                    <tr>
                      {section.comparisonTable.headers.map((h) => (
                        <th key={h} className="py-3 px-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {section.comparisonTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className={`py-3 px-4 align-top ${cIdx === 0 ? 'font-bold text-navy-800' : 'text-slate-600'}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section.checklist && section.checklist.length > 0 && (
              <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-5 space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
                  Actionable Checklist
                </span>
                <ul className="space-y-2 text-xs sm:text-sm text-emerald-950">
                  {section.checklist.map((item, cIdx) => (
                    <li key={cIdx} className="flex items-start gap-2.5 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}

        {/* Open Visible FAQ Section (never hidden behind clicks for crawlers or users) */}
        <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-5">
          <div className="flex items-center gap-2 text-navy-800">
            <HelpCircle className="w-5 h-5 text-teal-600" />
            <h2 className="text-xl sm:text-2xl font-extrabold">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {guide.faqs.map((faq) => (
              <div key={faq.question} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                <h3 className="font-bold text-sm sm:text-base text-navy-800">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Bar */}
        <div className="p-8 bg-gradient-to-r from-navy-800 to-navy-900 rounded-3xl text-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg sm:text-xl font-bold">Ready to Apply for Verified {guide.category} Roles?</h3>
            <p className="text-xs text-slate-300">
              Browse active {guide.category} openings audited directly against corporate career sites.
            </p>
          </div>
          <Link
            to={guide.categoryLink}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs whitespace-nowrap shadow-md"
          >
            <span>Explore {guide.category} Jobs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Related Guides */}
        <section className="pt-4">
          <h2 className="text-xl font-extrabold text-navy-800 mb-5">More Careerping Editorial Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedGuides.map((rg) => (
              <Link
                key={rg.slug}
                to={`/guidance/${rg.slug}/`}
                className="bg-white p-5 rounded-2xl border border-surface-border hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-teal-600 uppercase tracking-wider">{rg.category} • {rg.readTime}</span>
                  <h3 className="font-bold text-sm text-navy-800 leading-snug">{rg.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{rg.description}</p>
                </div>
                <span className="text-xs font-bold text-teal-700 inline-flex items-center gap-1">
                  Read Full Guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
};
