import React, { useState } from 'react';
import { Send, CheckCircle2, Clock, MapPin, AlertCircle, ShieldCheck } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { submitContactMessageToSupabase } from '../services/supabaseService';
import legalContent from '../data/legalAndTrustContent.json';

export const ContactPage: React.FC = () => {
  const { contact } = legalContent;
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    inquiry_type: 'Broken / Expired Job Link',
    subject: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (formData.name.trim().length < 2) {
      setSubmitError('Please enter your name or identifier (at least 2 characters).');
      return;
    }
    if (formData.subject.trim().length < 3 || formData.message.trim().length < 15) {
      setSubmitError('Please enter a brief subject and complaint details (at least 15 characters).');
      return;
    }

    setSubmitting(true);
    const res = await submitContactMessageToSupabase(formData);
    setSubmitting(false);

    if (res.success) {
      setSubmittedRef(res.referenceId);
      setFormData({
        name: '',
        inquiry_type: 'Broken / Expired Job Link',
        subject: '',
        message: ''
      });
    } else {
      setSubmitError(
        'Our online complaint queue is temporarily busy or initializing. Please wait a moment and try submitting again.'
      );
    }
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
          Website-Only Complaint &amp; Verification Desk
        </span>
        <h1 className="text-3xl font-extrabold text-navy-800">
          Raise a Complaint or Support Request
        </h1>
        <p className="text-slate-500 text-sm max-w-xl mx-auto mt-2">
          Report broken job links, raise a complaint, or request employer corrections directly on this website. No email address or phone number is required.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Website-Only Support Information */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm space-y-4 text-xs text-slate-600">
            <h2 className="text-base font-bold text-navy-800">Online Support Details</h2>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Complaint Channel</span>
                <span>{contact.supportChannel}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Review Turnaround</span>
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
            <h3 className="font-bold text-navy-800">Submission Guidelines</h3>
            <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
              {contact.guidelines.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Website-Only Complaint Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-surface-border shadow-sm">
          {submittedRef ? (
            <div className="text-center py-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-navy-800">Complaint / Ticket Submitted</h3>
              <p className="text-xs font-mono bg-slate-100 text-slate-800 inline-block px-3 py-1 rounded-lg">
                Ticket Reference: {submittedRef}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Your complaint has been logged directly into our moderation queue on Careerping. Our verification team reviews website tickets within 24–48 business hours.
              </p>
              <button
                onClick={() => setSubmittedRef(null)}
                className="mt-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Submit Another Complaint
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {submitError && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Name / Identifier *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter your name (no email or phone needed)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Complaint / Inquiry Category *</label>
                <select
                  value={formData.inquiry_type}
                  onChange={(e) => setFormData({ ...formData, inquiry_type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                >
                  <option value="Broken / Expired Job Link">Broken / Expired Job Link</option>
                  <option value="Complaint / Inaccurate Information">Raise a Complaint / Inaccurate Information</option>
                  <option value="Employer Correction / Removal">Employer Correction / Removal Notice</option>
                  <option value="Fraud / Impersonation Report">Report Recruitment Fraud / Scam</option>
                  <option value="Privacy / Data Inquiry">Privacy / Data Request</option>
                  <option value="General Editorial Inquiry">General Editorial Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g. Report closed portal link or listing correction"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Complaint / Message Details (No Email, Phone, or Resumes Needed) *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your complaint or paste the Careerping page URL you want reviewed. Do not share phone numbers, emails, or Aadhaar/PAN..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Ticket...' : 'Submit Complaint on Website'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
