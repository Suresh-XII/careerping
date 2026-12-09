import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import legalContent from '../data/legalAndTrustContent.json';

export const DisclaimerPage: React.FC = () => {
  const { disclaimer } = legalContent;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SEOHead
        title={disclaimer.title}
        description={disclaimer.description}
        canonicalPath="/disclaimer/"
      />

      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-navy-800">
          Job Information Disclaimer &amp; Anti-Fraud Notice
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Last Updated: {disclaimer.lastUpdated}
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            {disclaimer.alertTitle}
          </div>
          <p>{disclaimer.alertBody}</p>
        </div>

        {disclaimer.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="text-base font-bold text-navy-800">{sec.heading}</h2>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </section>
        ))}

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
          Need to flag a closed link or report suspicious impersonation?{' '}
          <Link to="/contact/" className="text-teal-700 font-semibold underline">
            Contact our Verification Desk
          </Link>.
        </div>
      </div>
    </div>
  );
};
