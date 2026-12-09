import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  Send,
  ShieldCheck
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { CAREER_GUIDES } from '../data/careerGuides';
import { CAREERPING_EDITORIAL_TEAM, CUSTOM_DOMAIN } from '../utils/jobUtils';

export const CareerGuidancePage: React.FC = () => {
  const faqItems = [
    {
      q: 'How does Careerping verify that job alerts are genuine and not fraudulent?',
      a: 'Every vacancy notice published on Careerping is cross-referenced against official corporate ATS endpoints (Workday, Greenhouse, Lever, Taleo) or official Indian government portals (.gov.in / .nic.in). Our editorial team validates link reachability and blocks third-party aggregators and fee-demanding intermediaries.'
    },
    {
      q: 'Can freshers with non-CS degrees (ECE, EEE, Mechanical, Civil) transition into IT and Cybersecurity roles?',
      a: 'Yes. Major Indian IT employers and several enterprise SOC programs accept graduates across engineering and science disciplines provided academic percentage norms are met and candidates pass coding, SQL, and networking screening evaluations.'
    },
    {
      q: 'What makes an entry-level resume pass corporate ATS software in India?',
      a: 'Use a clean, text-selectable single-column layout with standard section names (Education, Technical Skills, Projects, Experience), avoid tables and Canva skill graphics, and format project impact using quantifiable outcomes.'
    },
    {
      q: 'Does Careerping charge any fees or collect candidate resumes?',
      a: 'Never. Careerping is 100% free and operates on a strict zero-resume-storage architecture. Clicking apply directs you straight to the employer career portal.'
    }
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a
      }
    }))
  };

  const hubSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Career Guidance & Technical Interview Preparation Hub',
    url: `${CUSTOM_DOMAIN}/guidance/`,
    description: 'Long-form career roadmaps, ATS resume blueprints, government CS syllabus guides, and anti-scam checklists for Indian candidates.'
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <SEOHead
        title="Career Guidance & Technical Interview Preparation Hub - Careerping"
        description="In-depth career preparation guides for Indian candidates: SOC Analyst roadmap, ATS fresher resume blueprint, off-campus IT placement strategy, ISRO/DRDO CS syllabus, remote scam defense, and GRC interview prep."
        canonicalPath="/guidance/"
        jsonLd={[hubSchema, faqSchema]}
      />

      {/* Header */}
      <header className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
          <BookOpen className="w-3.5 h-3.5" /> Careerping Knowledge Hub • 6 In-Depth Pillars
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight">
          Career Guidance &amp; Interview Preparation Hub
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Long-form, peer-reviewed roadmaps, ATS resume checklists, government CS syllabi, and anti-scam verification manuals curated by Indian engineering and cybersecurity practitioners.
        </p>
        <div className="inline-flex items-center gap-2 text-xs text-slate-600 bg-slate-100 px-3.5 py-1.5 rounded-full">
          <UserCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>
            Edited by <Link to="/about/#editorial-standards" className="font-bold text-navy-800 underline">{CAREERPING_EDITORIAL_TEAM.deskName}</Link> • Updated December 2026
          </span>
        </div>
      </header>

      {/* 6 Standalone Deep-Dive Guides Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CAREER_GUIDES.map((guide) => (
          <article
            key={guide.slug}
            className="bg-white rounded-3xl border border-surface-border p-6 sm:p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-teal-50 text-teal-700 border border-teal-200">
                  {guide.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5" /> {guide.readTime}
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-navy-800 leading-snug">
                <Link to={`/guidance/${guide.slug}/`} className="hover:text-teal-700 transition-colors">
                  {guide.title}
                </Link>
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {guide.description}
              </p>

              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Inside This Guide:
                </span>
                <ul className="text-xs text-slate-700 space-y-1">
                  {guide.sections.slice(0, 3).map((s) => (
                    <li key={s.heading} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 flex-shrink-0 mt-0.5" />
                      <span className="truncate">{s.heading}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">By {guide.authorName}</span>
              <Link
                to={`/guidance/${guide.slug}/`}
                className="inline-flex items-center gap-1.5 font-bold text-teal-700 hover:text-teal-900"
              >
                Read Complete Guide <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>
        ))}
      </section>

      {/* Editorial Quality Standard Callout */}
      <section className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-navy-800">
          <ShieldCheck className="w-6 h-6 text-teal-600" />
          <h2 className="text-xl font-extrabold">Why Careerping Pairs Job Alerts With Deep Preparation Content</h2>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Applying blindly across dozens of corporate portals without understanding domain expectations, ATS keyword mechanics, and round-by-round technical criteria leads to unnecessary rejections. Every guide in the Careerping hub is written specifically for India&apos;s recruitment landscape—covering TCS NQT bands, Workday/Greenhouse parsers, ISRO/DRDO GATE syllabus splits, RBI/CERT-In cyber roles, and practical verification steps protecting freshers against remote employment fraud.
        </p>
      </section>

      {/* Open Visible FAQ Section (never collapsed so users & search crawlers see complete Q&A) */}
      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-navy-800">Frequently Asked Questions by Indian Job Seekers</h2>
          <p className="text-xs text-slate-500 mt-1">
            Direct answers covering portal verification, ATS resume compliance, and recruitment timelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqItems.map((faq) => (
            <div key={faq.q} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <h3 className="font-bold text-sm text-navy-800">{faq.q}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="text-center p-8 bg-gradient-to-r from-navy-800 via-navy-700 to-navy-800 rounded-3xl text-white space-y-4">
        <h3 className="text-xl sm:text-2xl font-bold">Ready to Apply with Confidence?</h3>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
          Put these preparation playbooks into action across our audited directory of active corporate and public-sector job portals.
        </p>
        <Link
          to="/latest-jobs/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-extrabold text-xs shadow-lg transition-all"
        >
          <span>Browse All Verified Active Jobs</span>
          <Send className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
