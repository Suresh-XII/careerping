import React from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import legalContent from '../data/legalAndTrustContent.json';

export const TermsPage: React.FC = () => {
  const { terms } = legalContent;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SEOHead
        title={terms.title}
        description={terms.description}
        canonicalPath="/terms/"
      />

      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-navy-800">
          Terms and Conditions
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Last Revised: {terms.lastRevised}
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {terms.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="text-base font-bold text-navy-800">{sec.heading}</h2>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </section>
        ))}

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
          Review related policies:{' '}
          <Link to="/privacy-policy/" className="text-teal-700 font-semibold underline">Privacy Policy</Link>
          {' • '}
          <Link to="/disclaimer/" className="text-teal-700 font-semibold underline">Job Disclaimer</Link>
          {' • '}
          <Link to="/contact/" className="text-teal-700 font-semibold underline">Contact Editorial Desk</Link>
        </div>
      </div>
    </div>
  );
};
