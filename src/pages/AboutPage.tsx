import React from 'react';
import { ShieldCheck, Target, Users, CheckCircle2, MapPin, DollarSign, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import legalContent from '../data/legalAndTrustContent.json';

export const AboutPage: React.FC = () => {
  const { about } = legalContent;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SEOHead
        title={about.title}
        description={about.description}
        canonicalPath="/about/"
      />

      <div className="text-center mb-12">
        <span className="text-xs font-bold text-teal-600 uppercase tracking-wider block mb-1">
          Our Mission, Team &amp; Verification Standards
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-800">
          About Careerping
        </h1>
        <p className="text-slate-500 text-sm max-w-2xl mx-auto mt-2 leading-relaxed">
          {about.subtitle}
        </p>
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 mt-4 bg-slate-100 px-3 py-1 rounded-full">
          <MapPin className="w-3.5 h-3.5 text-teal-600" />
          <span>Operated from Bengaluru, Karnataka, India</span>
        </div>
      </div>

      <div className="space-y-8 text-sm text-slate-700 leading-relaxed">
        {/* Who We Are */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-navy-800 flex items-center gap-2">
            <Target className="w-5 h-5 text-teal-600" /> Who Operates Careerping?
          </h2>
          {about.whoWeAre.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </section>

        {/* Editorial Team */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm space-y-5">
          <h2 className="text-xl font-bold text-navy-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-600" /> Editorial &amp; Verification Desk
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Every vacancy alert, interview syllabus breakdown, and technical roadmap on Careerping is curated and audited by our dedicated subject-matter reviewers:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {about.editorialTeam.map((member) => (
              <div key={member.name} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <h3 className="font-bold text-navy-800 text-sm">{member.name}</h3>
                <span className="block text-[11px] font-semibold text-teal-700">{member.role}</span>
                <p className="text-xs text-slate-600 leading-relaxed pt-1">{member.credentials}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5-Step SOP */}
        <section id="editorial-standards" className="bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm space-y-5">
          <h2 className="text-xl font-bold text-navy-800 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" /> 5-Step Official Verification Standard (SOP)
          </h2>
          <div className="space-y-3">
            {about.verificationSop.map((item) => (
              <div key={item.step} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-navy-800 text-xs sm:text-sm">{item.step}</h3>
                  <p className="text-xs text-slate-600 mt-1">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Funding Disclosure */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm space-y-3">
          <h2 className="text-xl font-bold text-navy-800 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-teal-600" /> Funding &amp; Independence Disclosure
          </h2>
          <p className="text-slate-700">{about.fundingDisclosure}</p>
          <div className="pt-3 flex flex-wrap gap-4 text-xs font-bold">
            <Link to="/privacy-policy/" className="text-teal-600 hover:text-teal-800 inline-flex items-center gap-1">
              Privacy Policy &amp; AdSense Disclosure <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/disclaimer/" className="text-teal-600 hover:text-teal-800 inline-flex items-center gap-1">
              Anti-Fraud Disclaimer <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/contact/" className="text-teal-600 hover:text-teal-800 inline-flex items-center gap-1">
              Report an Issue or Correction <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
