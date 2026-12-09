import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import legalContent from '../data/legalAndTrustContent.json';

export const PrivacyPolicyPage: React.FC = () => {
  const { privacyPolicy } = legalContent;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SEOHead
        title={privacyPolicy.title}
        description={privacyPolicy.description}
        canonicalPath="/privacy-policy/"
      />

      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-navy-800">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Effective Date: {privacyPolicy.effectiveDate}
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {privacyPolicy.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="text-base font-bold text-navy-800">{sec.heading}</h2>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            {'links' in sec && Array.isArray(sec.links) && sec.links.length > 0 && (
              <ul className="pt-1 space-y-1.5 list-disc list-inside text-teal-700 font-semibold">
                {sec.links.map((lnk) => (
                  <li key={lnk.url}>
                    <a
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-teal-900 inline-flex items-center gap-1"
                    >
                      {lnk.label} <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="pt-4 border-t border-slate-100 space-y-2">
          <h2 className="text-base font-bold text-navy-800">6. Privacy &amp; Consent Contact</h2>
          <p>
            For data access, correction, or privacy inquiries, email{' '}
            <a href="mailto:editorial@careerping.live" className="text-teal-700 font-semibold underline">
              editorial@careerping.live
            </a>{' '}
            or submit a request via our{' '}
            <Link to="/contact/" className="text-teal-700 font-semibold underline">
              Contact &amp; Verification Support page
            </Link>.
          </p>
        </section>
      </div>
    </div>
  );
};
