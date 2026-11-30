import React, { useState } from 'react';
import { 
  ShieldCheck, 
  FileCheck, 
  Terminal, 
  Building2, 
  Laptop, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Award,
  Clock,
  Send
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { Link } from 'react-router-dom';

export const CareerGuidancePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'cyber' | 'it' | 'freshers' | 'govt' | 'remote'>('all');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setExpandedFaq(expandedFaq === idx ? null : idx);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEOHead
        title="Career Guidance & Technical Interview Preparation Hub - Careerping"
        description="Comprehensive career preparation guides for Indian job seekers: L1/L2 SOC Analyst roadmaps, Fresher campus hiring strategies, ATS resume optimization, Government PSU exam syllabus, and remote work navigation."
        canonicalPath="/guidance"
      />

      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200 mb-3">
          <BookOpen className="w-3.5 h-3.5" /> Authentic Career Knowledge Hub
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight">
          Career Guidance & Interview Preparation Hub
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed">
          In-depth technical roadmaps, selection patterns, and actionable advice curated by senior engineers to help freshers and experienced candidates excel in recruitment drives across India.
        </p>
      </div>

      {/* Quick Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
        {[
          { id: 'all', label: 'All Guides' },
          { id: 'cyber', label: 'Cybersecurity & SOC' },
          { id: 'it', label: 'Software Engineering' },
          { id: 'freshers', label: 'Campus & Freshers' },
          { id: 'govt', label: 'Govt & PSU Exams' },
          { id: 'remote', label: 'Remote / WFH Strategies' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-navy-700 text-teal-300 shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MAIN GUIDES SECTION */}
      <div className="space-y-12">

        {/* GUIDE 1: Cybersecurity & SOC */}
        {(activeTab === 'all' || activeTab === 'cyber') && (
          <article className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-teal-600">
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center border border-teal-200">
                  <ShieldCheck className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-teal-600 uppercase tracking-wider block">Domain Mastery</span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy-800">
                    L1 & L2 SOC Analyst Complete Technical Roadmap (2026-2027)
                  </h2>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-600 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> 8 min read
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Security Operations Centers (SOCs) in India serve as the frontline defense for global enterprises, financial institutions, and government infrastructure. An entry-level (L1) or intermediate (L2) analyst is tasked with real-time continuous monitoring, triaging telemetry alerts, investigating potential intrusions, and escalating confirmed security incidents.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
                <h3 className="text-sm font-bold text-navy-800 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-teal-600" /> Core Networking & Protocols to Master
                </h3>
                <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                  <li><strong>OSI & TCP/IP Model:</strong> Understand layer encapsulation, MTU size, fragmentation, and TCP flags (SYN, ACK, FIN, RST, PSH, URG).</li>
                  <li><strong>DNS Architecture:</strong> DNS query/response structures, common malicious techniques including DNS Tunneling, Fast Flux, and DGA (Domain Generation Algorithms).</li>
                  <li><strong>HTTP/HTTPS Traffic Analysis:</strong> Status codes, headers (X-Forwarded-For, Content-Security-Policy), SSL/TLS handshakes, and decryption in enterprise proxies.</li>
                  <li><strong>Subnetting & Routing:</strong> CIDR notation, private vs public IP ranges (RFC 1918), NAT, and packet inspection using Wireshark.</li>
                </ul>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
                <h3 className="text-sm font-bold text-navy-800 flex items-center gap-2">
                  <Award className="w-4 h-4 text-teal-600" /> SIEM, EDR & Log Analysis Competencies
                </h3>
                <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                  <li><strong>Windows Security Event IDs:</strong> 4624 (Successful logon), 4625 (Failed logon), 4720 (User created), 4688 (Process creation with command-line auditing), and 1102 (Audit log cleared).</li>
                  <li><strong>SIEM Platforms:</strong> Hands-on search query syntax in Splunk (SPL), Microsoft Sentinel (KQL), or Elastic SIEM (EQL).</li>
                  <li><strong>EDR Triage:</strong> Investigating endpoint telemetry using tools like CrowdStrike Falcon, Microsoft Defender for Endpoint, or SentinelOne.</li>
                  <li><strong>MITRE ATT&CK Framework:</strong> Mapping attacker tactics (Initial Access, Execution, Persistence, Lateral Movement, Exfiltration).</li>
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Interview Golden Rule:</strong> Never answer an incident scenario by simply stating "I will block the IP address." Real interviewers look for investigation methodology: (1) Verify alert fidelity to rule out false positives, (2) Scope affected endpoints and user accounts, (3) Determine root cause and infection timeline, (4) Contain the asset, and (5) Document remediation actions.
              </div>
            </div>
          </article>
        )}

        {/* GUIDE 2: Software Engineering & IT */}
        {(activeTab === 'all' || activeTab === 'it') && (
          <article className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-blue-600">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-200">
                  <Terminal className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">Developer Blueprint</span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy-800">
                    Full-Stack & Backend Engineering Interview Preparation
                  </h2>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-600 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> 10 min read
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Software engineering recruitment across top product firms (Razorpay, Swiggy, PhonePe, Flipkart) and global capability centres (GCCs) in Bengaluru, Hyderabad, and Pune prioritizes problem-solving agility, clean code maintainability, and foundational systems architecture.
            </p>

            <div className="space-y-4">
              <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-navy-800">Phase 1: Data Structures & Algorithmic Rigor</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Focus on pattern-based problem solving rather than memorizing individual coding questions. Master the top 14 algorithmic patterns:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {['Two Pointers', 'Sliding Window', 'Fast & Slow Pointers', 'Merge Intervals', 'Binary Search Variants', 'Tree BFS & DFS', 'Graph Traversals (Dijkstra)', 'Dynamic Programming'].map((pat, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 font-medium text-slate-700 text-center">
                      {pat}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-navy-800">Phase 2: High-Level & Low-Level System Design (LLD / HLD)</h3>
                <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside leading-relaxed">
                  <li><strong>Database Trade-offs:</strong> When to choose relational ACID databases (PostgreSQL, MySQL) vs NoSQL document/key-value stores (MongoDB, Redis, Cassandra).</li>
                  <li><strong>Caching Strategies:</strong> Cache-Aside, Write-Through, Write-Behind, and eviction policies (LRU, LFU).</li>
                  <li><strong>Asynchronous Processing:</strong> Decoupling high-throughput endpoints using message brokers like Apache Kafka or RabbitMQ.</li>
                  <li><strong>Object-Oriented Design (LLD):</strong> SOLID design principles, Factory pattern, Strategy pattern, and Observer pattern with working code implementation.</li>
                </ul>
              </div>
            </div>
          </article>
        )}

        {/* GUIDE 3: Freshers & Campus Drives */}
        {(activeTab === 'all' || activeTab === 'freshers') && (
          <article className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-emerald-600">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-200">
                  <FileCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Entry-Level Strategy</span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy-800">
                    Fresher Off-Campus Hiring & ATS Resume Optimization (2025/2026 Batch)
                  </h2>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-600 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> 7 min read
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              With over 1.5 million engineering graduates entering the Indian market annually, automated Applicant Tracking Systems (ATS) reject up to 75% of incoming resumes before a human recruiter ever sees them. Applying structured resume design and test preparation techniques is essential.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <span className="w-6 h-6 rounded-lg bg-navy-700 text-teal-300 font-bold text-xs flex items-center justify-center">1</span>
                <h4 className="text-xs font-bold text-navy-800">Single-Column Architecture</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Never use two-column layouts, graphics, tables, or text boxes. ATS parsers read from left-to-right, top-to-bottom and frequently drop text trapped in secondary columns.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <span className="w-6 h-6 rounded-lg bg-navy-700 text-teal-300 font-bold text-xs flex items-center justify-center">2</span>
                <h4 className="text-xs font-bold text-navy-800">The X-Y-Z Formula</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Format every project bullet point as: "Accomplished [X] measured by [Y] by doing [Z]." For example: "Reduced API response times by 35% by implementing Redis caching and indexing queries."
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <span className="w-6 h-6 rounded-lg bg-navy-700 text-teal-300 font-bold text-xs flex items-center justify-center">3</span>
                <h4 className="text-xs font-bold text-navy-800">Standard Heading Tags</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Use standard section headings: "Education", "Technical Skills", "Projects", "Experience", and "Certifications". Do not invent non-standard titles like "My Journey" or "Things I Do".
                </p>
              </div>
            </div>
          </article>
        )}

        {/* GUIDE 4: Government & PSU Exams */}
        {(activeTab === 'all' || activeTab === 'govt') && (
          <article className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-purple-600">
                <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center border border-purple-200">
                  <Building2 className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-purple-600 uppercase tracking-wider block">Public Sector Pathways</span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy-800">
                    Cracking Central Government & PSU Computer Science Exams (ISRO, DRDO, NIC)
                  </h2>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-600 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> 6 min read
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Recruitment exams for Scientist/Engineer 'SC' at the Indian Space Research Organisation (ISRO), Defence Research and Development Organisation (DRDO), and National Informatics Centre (NIC) test core computer science theory rather than specific frameworks.
            </p>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">High-Weightage Subject Breakdown</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
                <div className="space-y-1.5">
                  <p><strong>1. Theory of Computation & Compiler Design:</strong> Regular expressions, DFA/NFA minimization, context-free grammars, Turing machines, parsing (LL, LR), and syntax-directed translation.</p>
                  <p><strong>2. Computer Networks:</strong> Subnetting calculations, sliding window protocols (Go-Back-N, Selective Repeat), TCP flow/congestion control, routing algorithms (OSPF, BGP).</p>
                </div>
                <div className="space-y-1.5">
                  <p><strong>3. Operating Systems:</strong> CPU scheduling, semaphores, deadlock handling (Banker's algorithm), memory virtualization, paging, and page replacement algorithms.</p>
                  <p><strong>4. Database Management Systems:</strong> Normalization (1NF through BCNF), SQL joins, transaction management, ACID properties, serializability, and B/B+ trees.</p>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* GUIDE 5: Remote & Work From Home */}
        {(activeTab === 'all' || activeTab === 'remote') && (
          <article className="bg-white rounded-3xl border border-surface-border p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-amber-600">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-200">
                  <Laptop className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">Modern Workplace</span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy-800">
                    Navigating Legitimate Remote & Work From Home (WFH) Tech Jobs
                  </h2>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-600 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> 5 min read
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Global software organizations and progressive Indian startups increasingly hire engineers on permanent remote or hybrid arrangements. Because remote jobs are frequently targeted by employment fraudsters, candidates must understand how to identify legitimate employers.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Hallmark of Legitimate Remote Roles
                </span>
                <ul className="space-y-1 list-disc list-inside text-emerald-950">
                  <li>Applications are hosted on official corporate domains (e.g. `careers.company.com`, Greenhouse, Lever, Workday).</li>
                  <li>Interviews include technical coding assessments, portfolio reviews, and structured video interviews.</li>
                  <li>Company provides official corporate equipment (laptops, monitors) or a documented reimbursement allowance.</li>
                  <li>Offers are formalized with signed appointment letters with PF, TDS, and GST compliance details.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200 space-y-2">
                <span className="font-bold text-rose-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" /> Warning Signs of Remote Scams
                </span>
                <ul className="space-y-1 list-disc list-inside text-rose-950">
                  <li>Recruiter contacts via WhatsApp or Telegram offering high pay for "data entry", "typing", or "ad clicking".</li>
                  <li>Candidate is asked to pay a "refundable security deposit", "training fee", or "laptop courier fee".</li>
                  <li>Interviews conducted solely via text chat without live video or verifiable corporate emails.</li>
                  <li>Employer requests bank passwords, OTPs, or asks to open crypto wallets.</li>
                </ul>
              </div>
            </div>
          </article>
        )}

      </div>

      {/* FREQUENTLY ASKED QUESTIONS SECTION */}
      <section className="mt-16 bg-slate-50 rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-6">
        <div className="text-center max-w-xl mx-auto mb-8">
          <h2 className="text-2xl font-bold text-navy-800">Frequently Asked Questions by Indian Job Seekers</h2>
          <p className="text-xs text-slate-500 mt-1">
            Common questions regarding applications, verification, recruitment cycles, and career development.
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
              q: 'How does Careerping verify that job alerts are genuine and not fraudulent?',
              a: 'Every notification published on Careerping is cross-referenced with official company career portals, verified press releases, or official gazette notifications. We never publish aggregate links or third-party agent postings, and all apply buttons route directly to the employer\'s primary domain.'
            },
            {
              q: 'Can freshers with non-CS degrees (Mechanical, Civil, Electrical) transition into IT roles?',
              a: 'Yes. Most major Indian IT service employers (TCS, Infosys, Cognizant, Wipro) accept graduates from all engineering disciplines provided they meet the minimum aggregate percentage (typically 60% or 6.0 CGPA) and pass the technical assessment covering DSA and SQL.'
            },
            {
              q: 'What certifications provide the highest return on investment for entry-level cybersecurity roles in India?',
              a: 'Foundational vendor-neutral certifications such as CompTIA Security+, CompTIA Network+, and practical hands-on labs like Certified Ethical Hacker (CEH Practical), eJPT, and Blue Team Level 1 (BTL1) carry significant weight during technical screening.'
            },
            {
              q: 'How long before graduation should students apply for summer internships?',
              a: 'Top tier tech companies (Google, Microsoft, Amazon, Cisco) begin their summer internship hiring processes 8 to 10 months in advance—typically between July and October of the preceding year. Candidates graduating in 2027 should begin applying in late 2025 and early 2026.'
            },
            {
              q: 'Does Careerping charge any fees to applicants or ask for resumes?',
              a: 'No. Careerping is 100% free for all job seekers. We never collect resumes, candidate phone numbers, or application fees. We operate strictly as an informational discovery portal connecting candidates directly to verified employer portals.'
            }
          ].map((faq, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-navy-800 hover:text-teal-600 transition-colors"
              >
                <span>{faq.q}</span>
                {expandedFaq === idx ? (
                  <ChevronUp className="w-4 h-4 text-teal-600 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
              </button>
              {expandedFaq === idx && (
                <div className="px-5 pb-5 pt-1 text-xs text-slate-600 border-t border-slate-100 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <div className="mt-12 text-center p-8 bg-gradient-to-r from-navy-800 via-navy-700 to-navy-800 rounded-3xl text-white space-y-4">
        <h3 className="text-xl sm:text-2xl font-bold">Ready to Explore Active Verified Opportunities?</h3>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
          Browse through our curated directory of live job openings with direct employer application links.
        </p>
        <Link
          to="/latest-jobs"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-extrabold text-xs shadow-lg transition-all"
        >
          <span>Browse All Verified Jobs</span>
          <Send className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
