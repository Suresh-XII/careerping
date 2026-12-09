import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { JobListingsPage, CategoryEditorialBlock } from './JobListingsPage';
import { JobCategory } from '../types/job';
import { SEOHead } from '../components/SEOHead';
import categoryEditorialData from '../data/categoryEditorialContent.json';

const CATEGORY_EDITORIAL_MAP = categoryEditorialData as Record<string, CategoryEditorialBlock>;

export const CATEGORY_CONFIG: Record<
  string,
  { category: JobCategory; title: string; desc: string; intro: string }
> = {
  'it-software': {
    category: 'IT & Software',
    title: 'IT & Software Development Jobs in India',
    desc: 'Explore verified software engineering, full-stack, backend, cloud, and application developer roles across India with direct corporate application links.',
    intro:
      'India’s technology corridors across Bengaluru, Hyderabad, Pune, Chennai, Mumbai, and Delhi NCR hire continuously for full-stack web engineering, Java/Spring Boot distributed backends, cloud reliability, and DevSecOps roles. Every posting below directs strictly to the employer’s verified recruitment domain and excludes unverified third-party brokers.'
  },
  cybersecurity: {
    category: 'Cybersecurity',
    title: 'Cybersecurity & SOC Analyst Openings in India',
    desc: 'Verified security operations center (SOC), incident response, cloud security, and vulnerability management roles across India.',
    intro:
      'Enterprise Security Operations Centers (SOCs), managed detection providers, and fintech compliance teams seek analysts fluent in TCP/IP packet triage, SIEM correlation (Splunk, Microsoft Sentinel), MITRE ATT&CK mapping, and endpoint forensics. Pair these active alerts with our complete SOC Analyst Roadmap inside Career Guidance.'
  },
  freshers: {
    category: 'Freshers',
    title: 'Fresher Jobs & Campus Trainee Vacancies in India',
    desc: 'Verified entry-level hiring drives, National Qualifier Tests, and graduate trainee vacancies for fresh B.Tech, BCA, B.Sc, and MCA graduates.',
    intro:
      'Breaking into India’s software and IT services ecosystem as a fresh graduate requires clear academic eligibility verification, single-column ATS resume formatting, and strong DSA plus SQL fundamentals. Browse active off-campus drives and trainee intakes audited directly against corporate portals.'
  },
  internships: {
    category: 'Internships',
    title: 'Paid Internships & Student Trainee Programs in India',
    desc: 'Verified technical student internships across software engineering, cloud, support engineering, and cybersecurity with direct university hiring portals.',
    intro:
      'Summer and winter technical internships at global product and engineering employers give pre-final and final-year students real production codebase experience and structured Pre-Placement Offer (PPO) pathways. Verify graduation year alignment and prepare core data structures ahead of coding rounds.'
  },
  'government-jobs': {
    category: 'Government Jobs',
    title: 'Central & State Government Tech & PSU Vacancies',
    desc: 'Official public-sector notifications for ISRO, DRDO, NIC, and technical scientific officer recruitment across India.',
    intro:
      'Scientific and technical recruitments across ISRO, DRDO, NIC, and public-sector undertakings rely strictly on core Computer Science gate-syllabus accuracy, original qualification certificates, and official .gov.in / .nic.in portal submissions.'
  },
  'work-from-home': {
    category: 'Work From Home',
    title: 'Remote & Work From Home (WFH) Tech Jobs in India',
    desc: 'Verified remote and hybrid software development, support, and engineering opportunities across India.',
    intro:
      'Legitimate remote engineering teams hire asynchronously via real corporate domains, structured technical evaluations, and documented employment contracts—never via Telegram chats or paid deposits. Check every remote opportunity here alongside our Remote Job Verification Checklist.'
  },
  'banking-finance': {
    category: 'Banking & Finance',
    title: 'Banking & Financial Technology Jobs in India',
    desc: 'Verified IT systems, payment gateways, and network security openings across Indian private and public-sector banks.',
    intro:
      'Digital banking rails including UPI, IMPS, and core banking switches require network security specialists, FinTech API developers, and infrastructure operations managers compliant with RBI and CERT-In regulatory frameworks.'
  },
  'core-engineering': {
    category: 'Core Engineering',
    title: 'Core Engineering, Embedded Systems & Hardware Supportability',
    desc: 'Embedded firmware, hardware diagnostics, AUTOSAR, IoT, and core systems engineering openings in India.',
    intro:
      'Core electronics, storage infrastructure, and automotive software engineering firms evaluate candidates on Embedded C/C++, operating system internals, communication buses (CAN, SPI, I2C, UART), and hardware-level root-cause debugging.'
  }
};

export const CategoryPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const cleanSlug = (categorySlug || '').toLowerCase().replace(/\/+$/, '');
  const match = cleanSlug ? CATEGORY_CONFIG[cleanSlug] : undefined;

  if (!match) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <SEOHead
          title="Job Category Not Found"
          description="The requested job category does not exist on Careerping."
          canonicalPath="/latest-jobs/"
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-navy-800 mb-2">Job Category Not Found</h1>
        <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
          This job category route is invalid. Browse all verified openings in our Jobs Directory.
        </p>
        <Link
          to="/latest-jobs/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 text-white font-semibold text-sm hover:bg-teal-600 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Browse All Verified Jobs
        </Link>
      </div>
    );
  }

  return (
    <JobListingsPage
      forcedCategory={match.category}
      pageTitle={match.title}
      pageDescription={match.desc}
      categoryIntro={match.intro}
      categoryEditorial={CATEGORY_EDITORIAL_MAP[cleanSlug]}
    />
  );
};
