import React, { useState } from 'react';
import { Send, CheckCircle2, Mail, Clock, MapPin, AlertCircle, Copy, Check } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { submitContactMessageToSupabase } from '../services/supabaseService';
import legalContent from '../data/legalAndTrustContent.json';

export const ContactPage: React.FC = () => {
  const { contact } = legalContent;
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fallbackMailReady, setFallbackMailReady] = useState(false);
  const [copiedMailText, setCopiedMailText] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    inquiry_type: 'Broken / Expired Job Link',
    subject: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (formData.name.trim().length < 2) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setSubmitError('Please provide a valid reply email address.');
      return;
    }
    if (formData.subject.trim().length < 3 || formData.message.trim().length < 15) {
      setSubmitError('Please enter a subject and a detailed message (at least 15 characters).');
      return;
    }

    setSubmitting(true);
    setFallbackMailReady(false);
    const res = await submitContactMessageToSupabase(formData);
    setSubmitting(false);

    if (res.success) {
      setSubmittedRef(res.referenceId);
      setFormData({
        name: '',
        email: '',
        inquiry_type: 'Broken / Expired Job Link',
        subject: '',
        message: ''
      });
    } else {
      setFallbackMailReady(true);
      setSubmitError(
        `Direct web submission is currently routed through email support. Click "Open Email App" below to send your message directly to ${contact.editorialEmail}.`
      );
    }
  };

  const mailtoBody = `Name: ${formData.name.trim()}\nReply Email: ${formData.email.trim()}\nCategory: ${formData.inquiry_type}\n\n${formData.message.trim()}`;
  const mailtoHref = `mailto:${contact.editorialEmail}?subject=${encodeURIComponent(
    `[${formData.inquiry_type}] ${formData.subject.trim()}`
  )}&body=${encodeURIComponent(mailtoBody)}`;

  const handleCopyInquiry = () => {
    navigator.clipboard.writeText(`To: ${contact.editorialEmail}\nSubject: ${formData.subject.trim()}\n\n${mailtoBody}`);
    setCopiedMailText(true);
    setTimeout(() => setCopiedMailText(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SEOHead
        title={contact.title}
        description={contact.description}
        canonicalPath="/contact/"
      />

      <div className="text-center mb-10">
        <span className="text-xs font-bold text-teal-600 uppercase tracking-wider block mb-1">
          Support, Takedowns &amp; Vacancy Verification
        </span>
        <h1 className="text-3xl font-extrabold text-navy-800">
          Contact Careerping
        </h1>
        <p className="text-slate-500 text-sm max-w-xl mx-auto mt-2">
          Report broken or closed job links, request an employer correction, or reach our editorial verification desk directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Direct Channels */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm space-y-4 text-xs text-slate-600">
            <h2 className="text-base font-bold text-navy-800">Direct Verification Channels</h2>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Editorial &amp; Corrections</span>
                <a href={`mailto:${contact.editorialEmail}`} className="text-teal-700 font-semibold underline">
                  {contact.editorialEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Employer Verification &amp; Takedowns</span>
                <a href={`mailto:${contact.verificationEmail}`} className="text-teal-700 font-semibold underline">
                  {contact.verificationEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Response Turnaround</span>
                <span>{contact.sla}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Operations Base</span>
                <span>{contact.operatingLocation}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-600">
            <h3 className="font-bold text-navy-800">Inquiry Guidelines</h3>
            <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
              {contact.guidelines.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Working Contact Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm">
          {submittedRef ? (
            <div className="text-center py-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-navy-800">Inquiry Logged Successfully</h3>
              <p className="text-xs font-mono bg-slate-100 text-slate-800 inline-block px-3 py-1 rounded-lg">
                Ticket Reference: {submittedRef}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Your message has been delivered to the Careerping Editorial &amp; Verification queue. Our team responds within 24–48 business hours.
              </p>
              <button
                onClick={() => setSubmittedRef(null)}
                className="mt-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {submitError && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                  {fallbackMailReady && (
                    <div className="flex flex-wrap gap-2 pl-6">
                      <a
                        href={mailtoHref}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs"
                      >
                        <Mail className="w-3.5 h-3.5" /> Open Email App
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyInquiry}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold text-xs hover:bg-amber-100"
                      >
                        {copiedMailText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedMailText ? 'Copied!' : 'Copy Message Details'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Full Name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Reply Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry Category *</label>
                <select
                  value={formData.inquiry_type}
                  onChange={(e) => setFormData({ ...formData, inquiry_type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                >
                  <option value="Broken / Expired Job Link">Broken / Expired Job Link</option>
                  <option value="Employer Correction / Removal">Employer Correction / Removal Notice</option>
                  <option value="Fraud / Impersonation Report">Report Recruitment Fraud / Scam</option>
                  <option value="General Editorial Inquiry">General Editorial Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g. Update deadline or closed portal link for..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Details (No Resumes or Sensitive PII) *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Include exact Careerping URL and details so our verification desk can resolve promptly..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
