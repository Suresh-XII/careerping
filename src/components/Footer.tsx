import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-900 text-slate-300 mt-auto border-t border-navy-800">
      {/* Top Disclaimer Banner */}
      <div className="bg-navy-800/80 border-b border-navy-700 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2 text-teal-400">
            <ShieldCheck className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold text-white">Fraud Prevention &amp; Candidate Safety:</span>
          </div>
          <p className="text-center md:text-left flex-1 text-slate-300">
            Careerping never asks for application fees, registration charges, or personal banking info. We link directly to official employer career portals.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center text-white">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                Career<span className="text-teal-400">ping</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              India&apos;s independent career alerts and preparation publication based in Bengaluru. Verified official job links, technical roadmaps, and ATS resume blueprints for graduates and professionals.
            </p>
          </div>

          {/* All 8 Job Categories */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Job Categories
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/category/it-software/" className="hover:text-teal-400 transition-colors">
                  IT &amp; Software
                </Link>
              </li>
              <li>
                <Link to="/category/cybersecurity/" className="hover:text-teal-400 transition-colors">
                  Cybersecurity Jobs
                </Link>
              </li>
              <li>
                <Link to="/category/freshers/" className="hover:text-teal-400 transition-colors">
                  Freshers Hiring
                </Link>
              </li>
              <li>
                <Link to="/category/internships/" className="hover:text-teal-400 transition-colors">
                  Paid Internships
                </Link>
              </li>
              <li>
                <Link to="/category/government-jobs/" className="hover:text-teal-400 transition-colors">
                  Government &amp; PSU
                </Link>
              </li>
              <li>
                <Link to="/category/work-from-home/" className="hover:text-teal-400 transition-colors">
                  Remote / WFH Jobs
                </Link>
              </li>
              <li>
                <Link to="/category/banking-finance/" className="hover:text-teal-400 transition-colors">
                  Banking &amp; Finance
                </Link>
              </li>
              <li>
                <Link to="/category/core-engineering/" className="hover:text-teal-400 transition-colors">
                  Core Engineering
                </Link>
              </li>
            </ul>
          </div>

          {/* Navigation & Guides */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Explore &amp; Guides
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/latest-jobs/" className="hover:text-teal-400 transition-colors">
                  All Active Vacancies
                </Link>
              </li>
              <li>
                <Link to="/guidance/" className="hover:text-teal-400 transition-colors">
                  Career Guidance Hub
                </Link>
              </li>
              <li>
                <Link to="/guidance/soc-analyst-career-roadmap-india/" className="hover:text-teal-400 transition-colors">
                  SOC Analyst Roadmap
                </Link>
              </li>
              <li>
                <Link to="/guidance/ats-friendly-fresher-resume-blueprint/" className="hover:text-teal-400 transition-colors">
                  ATS Resume Blueprint
                </Link>
              </li>
              <li>
                <Link to="/about/" className="hover:text-teal-400 transition-colors">
                  About Careerping
                </Link>
              </li>
              <li>
                <Link to="/contact/" className="hover:text-teal-400 transition-colors">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Legal &amp; Policies
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/disclaimer/" className="hover:text-teal-400 transition-colors">
                  Job Disclaimer &amp; Anti-Fraud
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy/" className="hover:text-teal-400 transition-colors">
                  Privacy Policy &amp; AdSense Notice
                </Link>
              </li>
              <li>
                <Link to="/terms/" className="hover:text-teal-400 transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-navy-800 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Careerping. All rights reserved. Bengaluru, India.</p>
          <p className="text-slate-400">
            Independent Career Research &amp; Verification Platform
          </p>
        </div>
      </div>
    </footer>
  );
};
