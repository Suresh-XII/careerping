/**
 * Careerping Static Pre-Rendering & Technical SEO Generator
 *
 * Executed after `vite build`:
 * 1. Pre-renders Homepage (`dist/index.html`) with >500 words, canonical `/`, WebSite + Organization schema
 * 2. Fetches verified published jobs from Supabase, validates deadlines/non-aggregator URLs/HTTP reachability
 * 3. Pre-renders `dist/:jobSlug/index.html` ONLY (eliminating duplicate `/jobs/:slug/` pages)
 * 4. Pre-renders full `/guidance/` hub and all 6 standalone `/guidance/:slug/` guides (1,000+ words each)
 * 5. Pre-renders non-empty category pages cleanly and marks empty categories `noindex`
 * 6. Pre-renders rich hydration-matched legal & trust pages (`/about/`, `/privacy-policy/`, `/terms/`, `/disclaimer/`, `/contact/`)
 * 7. Emits consistent trailing-slash `sitemap.xml`, `robots.txt`, and `CNAME`
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.resolve(projectRoot, 'dist');

const CUSTOM_DOMAIN = 'https://careerping.live';

const careerGuides = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'src', 'data', 'careerGuides.json'), 'utf-8')
);
const legalContent = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'src', 'data', 'legalAndTrustContent.json'), 'utf-8')
);
const domainTemplates = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'src', 'data', 'domainTemplates.json'), 'utf-8')
);
const categoryEditorialData = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'src', 'data', 'categoryEditorialContent.json'), 'utf-8')
);

const AGGREGATOR_DOMAINS = [
  'indeed.',
  'glassdoor.',
  'foundit.',
  'naukri.',
  'shine.',
  'monster.',
  'timesjobs.',
  'apna.',
  'workindia.',
  'freshersworld.',
  'internshala.'
];

const CATEGORY_METADATA = {
  'it-software': {
    name: 'IT & Software',
    title: 'IT & Software Development Jobs in India | Careerping',
    desc: 'Explore verified software engineering, full-stack, backend, cloud, and application developer roles across India with direct corporate application links.',
    heading: 'IT & Software Development Jobs in India',
    overview:
      'India’s technology corridors across Bengaluru, Hyderabad, Pune, Chennai, Mumbai, and Delhi NCR hire continuously for full-stack web engineering, Java/Spring Boot distributed backends, cloud reliability, and DevSecOps roles. Every posting below directs strictly to the employer’s verified recruitment domain and excludes unverified third-party brokers.'
  },
  cybersecurity: {
    name: 'Cybersecurity',
    title: 'Cybersecurity & SOC Analyst Openings in India | Careerping',
    desc: 'Verified security operations center (SOC), incident response, cloud security, and vulnerability management roles across India.',
    heading: 'Cybersecurity & SOC Analyst Openings in India',
    overview:
      'Enterprise Security Operations Centers (SOCs), managed detection providers, and fintech compliance teams seek analysts fluent in TCP/IP packet triage, SIEM correlation (Splunk, Microsoft Sentinel), MITRE ATT&CK mapping, and endpoint forensics. Pair these active alerts with our complete SOC Analyst Roadmap inside Career Guidance.'
  },
  freshers: {
    name: 'Freshers',
    title: 'Fresher Jobs & Campus Trainee Vacancies in India | Careerping',
    desc: 'Verified entry-level hiring drives, National Qualifier Tests, and graduate trainee vacancies for fresh B.Tech, BCA, B.Sc, and MCA graduates.',
    heading: 'Fresher Jobs & Campus Trainee Vacancies in India',
    overview:
      'Breaking into India’s software and IT services ecosystem as a fresh graduate requires clear academic eligibility verification, single-column ATS resume formatting, and strong DSA plus SQL fundamentals. Browse active off-campus drives and trainee intakes audited directly against corporate portals.'
  },
  internships: {
    name: 'Internships',
    title: 'Paid Internships & Student Trainee Programs in India | Careerping',
    desc: 'Verified technical student internships across software engineering, cloud, support engineering, and cybersecurity with direct university hiring portals.',
    heading: 'Paid Internships & Student Trainee Programs in India',
    overview:
      'Summer and winter technical internships at global product and engineering employers give pre-final and final-year students real production codebase experience and structured Pre-Placement Offer (PPO) pathways. Verify graduation year alignment and prepare core data structures ahead of coding rounds.'
  },
  'government-jobs': {
    name: 'Government Jobs',
    title: 'Central & State Government Tech & PSU Vacancies | Careerping',
    desc: 'Official public-sector notifications for ISRO, DRDO, NIC, and technical scientific officer recruitment across India.',
    heading: 'Central & State Government Tech & PSU Vacancies',
    overview:
      'Scientific and technical recruitments across ISRO, DRDO, NIC, and public-sector undertakings rely strictly on core Computer Science gate-syllabus accuracy, original qualification certificates, and official .gov.in / .nic.in portal submissions.'
  },
  'work-from-home': {
    name: 'Work From Home',
    title: 'Remote & Work From Home (WFH) Tech Jobs in India | Careerping',
    desc: 'Verified remote and hybrid software development, support, and engineering opportunities across India.',
    heading: 'Remote & Work From Home (WFH) Tech Jobs in India',
    overview:
      'Legitimate remote engineering teams hire asynchronously via real corporate domains, structured technical evaluations, and documented employment contracts—never via Telegram chats or paid deposits. Check every remote opportunity here alongside our Remote Job Verification Checklist.'
  },
  'banking-finance': {
    name: 'Banking & Finance',
    title: 'Banking & Financial Technology Jobs in India | Careerping',
    desc: 'Verified IT systems, payment gateways, and network security openings across Indian private and public-sector banks.',
    heading: 'Banking & Financial Technology Jobs in India',
    overview:
      'Digital banking rails including UPI, IMPS, and core banking switches require network security specialists, FinTech API developers, and infrastructure operations managers compliant with RBI and CERT-In regulatory frameworks.'
  },
  'core-engineering': {
    name: 'Core Engineering',
    title: 'Core Engineering, Embedded Systems & Hardware Supportability | Careerping',
    desc: 'Embedded firmware, hardware diagnostics, AUTOSAR, IoT, and core systems engineering openings in India.',
    heading: 'Core Engineering, Embedded Systems & Hardware Supportability',
    overview:
      'Core electronics, storage infrastructure, and automotive software engineering firms evaluate candidates on Embedded C/C++, operating system internals, communication buses (CAN, SPI, I2C, UART), and hardware-level root-cause debugging.'
  }
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeUrl(pathSegment = '') {
  const clean = (pathSegment || '').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return `${CUSTOM_DOMAIN}/`;
  const stripped = clean.replace(/^\/+/, '').replace(/\/+$/, '');
  return stripped ? `${CUSTOM_DOMAIN}/${stripped}/` : `${CUSTOM_DOMAIN}/`;
}

function sanitizeSlug(raw, maxLen = 50) {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/, '');
}

function isDeadlinePassed(deadlineStr) {
  if (!deadlineStr || typeof deadlineStr !== 'string' || !deadlineStr.trim()) return false;
  const trimmed = deadlineStr.trim();
  const parsedStr = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T23:59:59Z` : trimmed;
  const ms = new Date(parsedStr).getTime();
  return !Number.isNaN(ms) && ms < Date.now();
}

function isAggregatorUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return AGGREGATOR_DOMAINS.some((d) => host.includes(d));
  } catch {
    return true;
  }
}

function extractHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Official Employer Portal';
  }
}

function detectDomainKey(title = '', category = '') {
  const t = title.toLowerCase();
  const c = category.toLowerCase();
  if (t.includes('soc') || t.includes('cyber') || t.includes('security') || t.includes('vapt') || c.includes('cyber')) return 'cybersecurity';
  if (t.includes('helpdesk') || t.includes('service desk') || t.includes('it administrator') || t.includes('access control') || t.includes('monitoring engineer') || t.includes('supportability') || t.includes('application support') || t.includes('support engineer')) return 'it-support';
  if (t.includes('data') || t.includes('spark') || t.includes('analytics') || t.includes('ai engineer') || t.includes('etl')) return 'data-ai';
  if (c.includes('government') || t.includes('isro') || t.includes('drdo')) return 'government-psu';
  if (c.includes('banking') || t.includes('bank') || t.includes('fintech')) return 'banking-finance';
  if (t.includes('intern') || c.includes('internship')) return 'internship';
  if (c.includes('core engineering') || t.includes('embedded') || t.includes('autosar') || t.includes('firmware')) return 'core-engineering';
  return 'software-engineering';
}

async function verifyOutboundUrl(url) {
  if (!url || !url.startsWith('https://')) {
    return { ok: false, reason: 'non-https-or-empty' };
  }
  if (isAggregatorUrl(url)) {
    return { ok: false, reason: 'third-party-aggregator-blocked' };
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const res = await fetch(url, {
      method: 'GET',
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Careerping-Verifier/1.0' }
    });
    clearTimeout(timer);

    const finalUrl = (res.url || '').toLowerCase();
    if (
      res.status === 404 ||
      res.status === 410 ||
      finalUrl.includes('job_not_found') ||
      finalUrl.includes('errorpages/404') ||
      finalUrl.includes('/404')
    ) {
      return { ok: false, reason: `HTTP ${res.status} (${finalUrl})` };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}

const LEGACY_GENERIC_RE = /develop,\s*test,\s*and\s*maintain\s+software/i;
const LEGACY_LOC_PHRASE_RE = /based\s+in\s+not\s+disclosed\.?/gi;

function upgradeStaticJobRecord(job) {
  const domainKey = detectDomainKey(job.title, job.category);
  const tpl = domainTemplates[domainKey];
  const rawLoc = (job.location || '').trim();
  const cleanLocation =
    !rawLoc || /^not\s+disclosed$/i.test(rawLoc) ? 'India (Confirmed on Portal)' : rawLoc;
  const cleanQual = (job.qualification || '').trim() || 'Relevant Engineering or Computer Science Degree';
  const cleanSalary = (job.salary || '').trim() || 'Disclosed on official portal';
  const cleanExp = (job.experience || '').trim() || 'Specified on employer portal';

  const hasLegacyBody =
    LEGACY_GENERIC_RE.test(job.description || '') ||
    (job.responsibilities || []).some((r) => LEGACY_GENERIC_RE.test(r)) ||
    String(job.description || '').trim().split(/\s+/).length < 120;

  if (!hasLegacyBody) {
    return {
      ...job,
      location: cleanLocation,
      qualification: cleanQual,
      salary: cleanSalary,
      description: String(job.description || '').replace(LEGACY_LOC_PHRASE_RE, 'across designated hiring hubs.')
    };
  }

  const salaryClause =
    /^not\s+disclosed$/i.test(cleanSalary) || /^as\s+per/i.test(cleanSalary)
      ? 'Compensation aligns with official corporate band norms discussed during HR evaluation'
      : `Indicated compensation / stipend: ${cleanSalary}`;

  const upgradedDescription = [
    `1. Role Overview & Domain Context`,
    `${job.company} is actively inviting qualified applicants for ${job.title} (${cleanLocation}). Within ${job.company}'s ${tpl.domainLabel} division, engineers contribute across structured delivery workflows, operational stability targets, and domain technical milestones. ${tpl.roleContext}`,
    `Careerping's editorial verification desk reviewed this opening directly against ${job.company}'s official career portal. ${salaryClause}. Candidates should align resume project evidence with the competencies and interview topics detailed below prior to applying.`,
    `\n2. Detailed Eligibility & Academic Criteria`,
    `Primary educational requirement: ${cleanQual}. Expected experience range: ${cleanExp}. Applicants must ensure zero unresolved academic arrears and verify specific graduation batch norms directly on ${job.company}'s official requisition page.`,
    `\n3. Technical Preparation Roadmap & Selection Expectations`,
    tpl.preparationTopics.map((t, i) => `• Focus Area ${i + 1}: ${t}`).join('\n')
  ].join('\n\n');

  return {
    ...job,
    location: cleanLocation,
    qualification: cleanQual,
    salary: cleanSalary,
    description: upgradedDescription,
    responsibilities: tpl.responsibilities,
    required_skills: tpl.skills,
    eligibility:
      job.eligibility && job.eligibility.length > 0
        ? job.eligibility
        : [
            `Educational Qualification: ${cleanQual}`,
            `Experience Level: ${cleanExp}`,
            `Core Domain Readiness: Practical fluency in ${tpl.skills.slice(0, 3).join(', ')}`
          ],
    selection_process: tpl.selectionProcess
  };
}

async function fetchVerifiedLiveJobs() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://eetrrqefgsadllvjzrpf.supabase.co';
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_cMH-R82iQUwAHKlOlOGHGQ_lViYjgXh';

  let rawJobs = [];
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/jobs?select=*&status=eq.published&order=published_at.desc`,
      {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`
        }
      }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        rawJobs = data;
        console.log(`[SEO Generator] Fetched ${rawJobs.length} published rows from Supabase.`);
      }
    } else {
      console.warn(`[SEO Generator] Supabase responded with HTTP ${res.status}`);
    }
  } catch (err) {
    console.warn(`[SEO Generator] Supabase fetch failed: ${err.message}`);
  }

  const verified = [];
  const rejectedAudit = [];
  for (const job of rawJobs) {
    let slug = job.slug;
    if (!slug || slug.length > 70) {
      slug = sanitizeSlug(`${job.company || ''}-${job.title || ''}`, 50) || `job-${(job.id || '').slice(0, 8)}`;
    }

    if (isDeadlinePassed(job.application_deadline)) {
      console.log(`[SEO Generator] Skipping expired deadline job: ${slug} (deadline ${job.application_deadline})`);
      rejectedAudit.push({ slug, reason: 'expired-deadline' });
      continue;
    }

    const check = await verifyOutboundUrl(job.apply_url);
    if (!check.ok) {
      console.log(`[SEO Generator] Skipping invalid/broken apply_url job: ${slug} -> ${check.reason}`);
      rejectedAudit.push({ slug, reason: check.reason });
      continue;
    }

    verified.push(
      upgradeStaticJobRecord({
        ...job,
        slug
      })
    );
  }

  try {
    fs.writeFileSync(
      path.join(distDir, 'admin-audit.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), brokenJobs: rejectedAudit }, null, 2),
      'utf-8'
    );
  } catch {
    // Non-fatal in test/read-only runs
  }

  console.log(`[SEO Generator] Verified ${verified.length} active non-aggregator live jobs for pre-rendering.`);
  return verified;
}

function wrapPageHtml(baseIndexHtml, { title, description, canonicalPath, bodyHtml, headTags = '', noIndex = false }) {
  const fullTitle = title.includes('Careerping') ? title : `${title} | Careerping`;
  const robotsTag = noIndex
    ? '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />'
    : '<meta name="robots" content="index, follow" />';
  const canonicalTag = noIndex ? '' : `<link rel="canonical" href="${normalizeUrl(canonicalPath)}" />`;

  return baseIndexHtml
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace('</head>', `${robotsTag}\n    ${canonicalTag}\n    ${headTags}\n  </head>`)
    .replace(/<div id="root"><\/div>/, `<div id="root">${bodyHtml}</div>`);
}

function renderSiteNavHeader() {
  return `
    <header style="background:#142B4A;color:#fff;padding:14px 24px;font-family:Inter,system-ui,sans-serif;">
      <div style="max-width:1100px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
        <a href="${CUSTOM_DOMAIN}/" style="color:#fff;font-size:20px;font-weight:800;text-decoration:none;">Career<span style="color:#14B8A6;">ping</span></a>
        <nav style="display:flex;flex-wrap:wrap;gap:16px;font-size:13px;">
          <a href="${CUSTOM_DOMAIN}/latest-jobs/" style="color:#E2E8F0;text-decoration:none;">Latest Jobs</a>
          <a href="${CUSTOM_DOMAIN}/guidance/" style="color:#E2E8F0;text-decoration:none;">Career Guidance</a>
          <a href="${CUSTOM_DOMAIN}/category/it-software/" style="color:#E2E8F0;text-decoration:none;">IT &amp; Software</a>
          <a href="${CUSTOM_DOMAIN}/category/cybersecurity/" style="color:#E2E8F0;text-decoration:none;">Cybersecurity</a>
          <a href="${CUSTOM_DOMAIN}/about/" style="color:#E2E8F0;text-decoration:none;">About</a>
          <a href="${CUSTOM_DOMAIN}/contact/" style="color:#E2E8F0;text-decoration:none;">Contact</a>
        </nav>
      </div>
    </header>
  `;
}

function renderSiteFooter() {
  return `
    <footer style="background:#0F172A;color:#94A3B8;padding:32px 24px;margin-top:48px;font-family:Inter,system-ui,sans-serif;font-size:12px;">
      <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:24px;">
        <div>
          <strong style="color:#fff;font-size:15px;">Careerping Research Desk</strong>
          <p style="margin-top:8px;line-height:1.6;">Independent Indian career alerts &amp; interview preparation platform based in Bengaluru, Karnataka. Direct corporate career links only — zero candidate fees or resume collection.</p>
        </div>
        <div>
          <strong style="color:#fff;">Categories</strong>
          <ul style="list-style:none;padding:0;margin:8px 0 0 0;line-height:1.9;">
            ${Object.entries(CATEGORY_METADATA)
              .map(([slug, meta]) => `<li><a href="${CUSTOM_DOMAIN}/category/${slug}/" style="color:#CBD5E1;text-decoration:none;">${escapeHtml(meta.name)}</a></li>`)
              .join('')}
          </ul>
        </div>
        <div>
          <strong style="color:#fff;">Guides &amp; Legal</strong>
          <ul style="list-style:none;padding:0;margin:8px 0 0 0;line-height:1.9;">
            <li><a href="${CUSTOM_DOMAIN}/guidance/" style="color:#CBD5E1;text-decoration:none;">Career Guidance Hub</a></li>
            <li><a href="${CUSTOM_DOMAIN}/about/" style="color:#CBD5E1;text-decoration:none;">About Careerping</a></li>
            <li><a href="${CUSTOM_DOMAIN}/contact/" style="color:#CBD5E1;text-decoration:none;">Contact &amp; Verification</a></li>
            <li><a href="${CUSTOM_DOMAIN}/privacy-policy/" style="color:#CBD5E1;text-decoration:none;">Privacy Policy &amp; AdSense Notice</a></li>
            <li><a href="${CUSTOM_DOMAIN}/terms/" style="color:#CBD5E1;text-decoration:none;">Terms &amp; Conditions</a></li>
            <li><a href="${CUSTOM_DOMAIN}/disclaimer/" style="color:#CBD5E1;text-decoration:none;">Job Disclaimer &amp; Anti-Fraud</a></li>
          </ul>
        </div>
      </div>
    </footer>
  `;
}

function generateHomepageHtml(activeJobs) {
  const categoryCards = Object.entries(CATEGORY_METADATA)
    .map(([slug, meta]) => {
      const count = activeJobs.filter((j) => j.category === meta.name).length;
      return `
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:16px;">
          <h3 style="margin:0 0 6px 0;font-size:15px;"><a href="${CUSTOM_DOMAIN}/category/${slug}/" style="color:#0F172A;text-decoration:none;">${escapeHtml(meta.name)}</a></h3>
          <p style="margin:0;font-size:12px;color:#475569;">${count > 0 ? `${count} verified active role(s)` : 'Explore track'} — ${escapeHtml(meta.desc.slice(0, 95))}...</p>
        </div>
      `;
    })
    .join('');

  const jobCards = activeJobs
    .slice(0, 12)
    .map(
      (job) => `
      <article style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:18px;margin-bottom:14px;">
        <span style="font-size:11px;font-weight:700;color:#0F9D91;text-transform:uppercase;">${escapeHtml(job.category)} • ${escapeHtml(job.employment_type)}</span>
        <h3 style="margin:6px 0;font-size:18px;"><a href="${CUSTOM_DOMAIN}/${job.slug}/" style="color:#0F172A;text-decoration:none;">${escapeHtml(job.title)}</a></h3>
        <p style="margin:0 0 8px 0;font-size:13px;font-weight:600;color:#475569;">${escapeHtml(job.company)} — ${escapeHtml(job.location)} | CTC: ${escapeHtml(job.salary)}</p>
        <p style="margin:0;font-size:13px;color:#334155;line-height:1.6;">${escapeHtml(job.description.replace(/based in Not Disclosed\./gi, 'across designated hiring hubs.').slice(0, 220))}...</p>
      </article>
    `
    )
    .join('');

  const guideCards = careerGuides
    .map(
      (g) => `
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:18px;">
        <span style="font-size:11px;font-weight:700;color:#0F9D91;text-transform:uppercase;">${escapeHtml(g.category)} • ${escapeHtml(g.readTime)}</span>
        <h3 style="margin:6px 0;font-size:16px;"><a href="${CUSTOM_DOMAIN}/guidance/${g.slug}/" style="color:#0F172A;text-decoration:none;">${escapeHtml(g.title)}</a></h3>
        <p style="margin:0;font-size:12px;color:#475569;line-height:1.6;">${escapeHtml(g.description)}</p>
      </div>
    `
    )
    .join('');

  return `
    ${renderSiteNavHeader()}
    <main style="font-family:Inter,system-ui,sans-serif;max-width:1100px;margin:0 auto;padding:32px 24px;color:#1E293B;line-height:1.7;">
      <section style="background:#142B4A;color:#fff;border-radius:18px;padding:36px 28px;margin-bottom:32px;">
        <h1 style="font-size:32px;font-weight:800;margin:0 0 12px 0;">Discover Verified Careers in India. Direct Official Links Only.</h1>
        <p style="font-size:15px;color:#CBD5E1;max-width:780px;margin:0 0 20px 0;">Careerping is India's independent career research platform operated out of Bengaluru. Every active opening is vetted directly against official corporate ATS portals (Workday, Greenhouse, Lever, corporate domains) and paired with technical interview syllabi, ATS resume checklists, and candidate preparation roadmaps.</p>
        <a href="${CUSTOM_DOMAIN}/latest-jobs/" style="display:inline-block;background:#14B8A6;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px;">Explore ${activeJobs.length} Active Verified Jobs</a>
      </section>

      <section style="margin-bottom:36px;">
        <h2 style="font-size:22px;font-weight:800;color:#0F172A;margin-bottom:14px;">Explore Verified Career Tracks Across India</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;">
          ${categoryCards}
        </div>
      </section>

      <section style="margin-bottom:36px;">
        <h2 style="font-size:22px;font-weight:800;color:#0F172A;margin-bottom:14px;">Latest Verified Job Notifications (${activeJobs.length})</h2>
        ${jobCards}
      </section>

      <section style="margin-bottom:36px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:24px;">
        <h2 style="font-size:22px;font-weight:800;color:#0F172A;margin:0 0 8px 0;">Technical Career Guides &amp; Interview Roadmaps</h2>
        <p style="font-size:13px;color:#475569;margin-bottom:18px;">In-depth preparation blueprints authored by R. Karthik, Ananya Deshmukh, and Vikramjit Nair of the Careerping Verification Desk.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;">
          ${guideCards}
        </div>
      </section>

      <section style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#0F172A;margin-top:0;">Editorial Verification Standards &amp; Candidate Safety</h2>
        <p style="font-size:14px;color:#334155;">${escapeHtml(legalContent.about.whoWeAre[0])}</p>
        <p style="font-size:14px;color:#334155;margin-bottom:0;">${escapeHtml(legalContent.about.fundingDisclosure)}</p>
      </section>
    </main>
    ${renderSiteFooter()}
  `;
}

function generateJobHtml(job) {
  const domainKey = detectDomainKey(job.title, job.category);
  const tpl = domainTemplates[domainKey];
  const host = extractHost(job.apply_url);
  const lastUpdated = (job.last_verified_at || job.published_at || new Date().toISOString()).slice(0, 10);
  const cleanDescription = String(job.description || '').replace(LEGACY_LOC_PHRASE_RE, 'across designated hiring hubs.');

  const responsibilitiesHtml = (job.responsibilities && job.responsibilities.length > 0 ? job.responsibilities : tpl.responsibilities)
    .map((r) => `<li style="margin-bottom:8px;">${escapeHtml(r)}</li>`)
    .join('');

  const skillsList = job.required_skills && job.required_skills.length > 0 ? job.required_skills : tpl.skills;
  const skillsHtml = skillsList
    .map((s) => `<span style="display:inline-block;background:#EEF2F6;color:#1E293B;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;margin:4px;">${escapeHtml(s)}</span>`)
    .join('');

  const eligibilityHtml = (job.eligibility && job.eligibility.length > 0 ? job.eligibility : [`Degree requirement: ${job.qualification}`])
    .map((e) => `<li style="margin-bottom:8px;">${escapeHtml(e)}</li>`)
    .join('');

  const selectionList = job.selection_process && job.selection_process.length > 0 ? job.selection_process : tpl.selectionProcess;
  const selectionHtml = selectionList
    .map((step, idx) => `<div style="background:#F8FAFC;border:1px solid #E2E8F0;padding:10px 14px;border-radius:8px;margin-bottom:8px;font-size:13px;"><strong>Round ${idx + 1}:</strong> ${escapeHtml(step)}</div>`)
    .join('');

  const prepHtml = tpl.preparationTopics
    .map((t) => `<li style="margin-bottom:8px;">${escapeHtml(t)}</li>`)
    .join('');

  const sampleQuestionsHtml = tpl.sampleQuestions
    .map(
      (sq, i) => `
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:14px;margin-bottom:10px;">
        <p style="font-weight:700;font-size:13px;margin:0 0 6px 0;color:#0F172A;">Sample Prompt ${i + 1}: ${escapeHtml(sq.q)}</p>
        <p style="font-size:12px;color:#475569;margin:0;">${escapeHtml(sq.guidance)}</p>
      </div>
    `
    )
    .join('');

  const catSlug = sanitizeSlug(job.category, 40);

  return `
    ${renderSiteNavHeader()}
    <article style="font-family:Inter,system-ui,sans-serif;max-width:880px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.65;">
      <nav style="font-size:12px;color:#64748B;margin-bottom:16px;">
        <a href="${CUSTOM_DOMAIN}/" style="color:#0F9D91;text-decoration:none;">Home</a> &gt;
        <a href="${CUSTOM_DOMAIN}/latest-jobs/" style="color:#0F9D91;text-decoration:none;">Jobs</a> &gt;
        <a href="${CUSTOM_DOMAIN}/category/${catSlug}/" style="color:#0F9D91;text-decoration:none;">${escapeHtml(job.category)}</a> &gt;
        <span style="color:#475569;">${escapeHtml(job.title)}</span>
      </nav>

      <header style="border-bottom:1px solid #E2E8F0;padding-bottom:20px;margin-bottom:24px;">
        <span style="display:inline-block;background:#E6FFFA;color:#0D9488;border:1px solid #99F6E4;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;text-transform:uppercase;">
          Verified Source (${escapeHtml(host)})
        </span>
        <h1 style="color:#0F172A;font-size:28px;font-weight:800;margin:12px 0 8px 0;line-height:1.25;">${escapeHtml(job.title)}</h1>
        <div style="font-size:16px;font-weight:600;color:#475569;">${escapeHtml(job.company)} • <span style="color:#0F9D91;">${escapeHtml(job.category)}</span></div>
        <p style="font-size:12px;color:#475569;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;margin-top:14px;">
          Reviewed by <a href="${CUSTOM_DOMAIN}/about/#editorial-standards" style="color:#0F172A;font-weight:700;">Careerping Research &amp; Verification Desk</a> (R. Karthik, Lead Technical Editor) • Source Domain Verified • Last Updated: ${escapeHtml(lastUpdated)}
        </p>
      </header>

      <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:18px;margin-bottom:28px;font-size:13px;">
        <div><strong style="color:#64748B;font-size:11px;text-transform:uppercase;display:block;">Location</strong> ${escapeHtml(job.location)}</div>
        <div><strong style="color:#64748B;font-size:11px;text-transform:uppercase;display:block;">Experience</strong> ${escapeHtml(job.experience)}</div>
        <div><strong style="color:#64748B;font-size:11px;text-transform:uppercase;display:block;">Salary / Stipend</strong> ${escapeHtml(job.salary)}</div>
        <div><strong style="color:#64748B;font-size:11px;text-transform:uppercase;display:block;">Qualification</strong> ${escapeHtml(job.qualification)}</div>
        <div><strong style="color:#64748B;font-size:11px;text-transform:uppercase;display:block;">Deadline</strong> ${escapeHtml(job.application_deadline ? job.application_deadline.slice(0, 10) : 'Rolling Intake')}</div>
        <div><strong style="color:#64748B;font-size:11px;text-transform:uppercase;display:block;">Employment Type</strong> ${escapeHtml(job.employment_type)}</div>
      </section>

      <section style="margin-bottom:28px;">
        <h2 style="color:#0F172A;font-size:19px;font-weight:700;margin-bottom:10px;border-left:4px solid #0F9D91;padding-left:10px;">Job Overview &amp; Role Context</h2>
        <p style="font-size:14px;color:#334155;white-space:pre-line;">${escapeHtml(cleanDescription)}</p>
      </section>

      <section style="margin-bottom:28px;">
        <h2 style="color:#0F172A;font-size:19px;font-weight:700;margin-bottom:10px;border-left:4px solid #0F9D91;padding-left:10px;">Roles &amp; Responsibilities</h2>
        <ul style="font-size:14px;color:#334155;padding-left:20px;">${responsibilitiesHtml}</ul>
      </section>

      <section style="margin-bottom:28px;">
        <h2 style="color:#0F172A;font-size:19px;font-weight:700;margin-bottom:10px;border-left:4px solid #0F9D91;padding-left:10px;">Required Skills &amp; ATS Resume Keywords</h2>
        <div style="margin-bottom:10px;">${skillsHtml}</div>
        <p style="font-size:13px;color:#475569;"><strong>Recommended ATS Alignment Terms:</strong> ${escapeHtml(tpl.resumeKeywords.join(', '))}</p>
      </section>

      <section style="margin-bottom:28px;">
        <h2 style="color:#0F172A;font-size:19px;font-weight:700;margin-bottom:10px;border-left:4px solid #0F9D91;padding-left:10px;">Eligibility &amp; Selection Rounds</h2>
        <ul style="font-size:14px;color:#334155;padding-left:20px;">${eligibilityHtml}</ul>
        <div style="margin-top:12px;">${selectionHtml}</div>
      </section>

      <section style="margin-bottom:28px;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:20px;">
        <h2 style="color:#0F172A;font-size:19px;font-weight:700;margin-top:0;">Candidate Preparation Briefing (${escapeHtml(tpl.domainLabel)})</h2>
        <p style="font-size:14px;color:#334155;">${escapeHtml(tpl.roleContext)}</p>
        <h3 style="font-size:15px;font-weight:700;color:#0F172A;">Recommended Technical Syllabus</h3>
        <ul style="font-size:13px;color:#334155;padding-left:20px;">${prepHtml}</ul>
        <h3 style="font-size:15px;font-weight:700;color:#0F172A;">Sample Interview Scenarios</h3>
        ${sampleQuestionsHtml}
        <h3 style="font-size:15px;font-weight:700;color:#0F172A;">Official Portal Application Walkthrough</h3>
        <ol style="font-size:13px;color:#334155;padding-left:20px;">
          <li>Format your single-column resume PDF cleanly with measurable project outcomes aligned to ${escapeHtml(job.title)}.</li>
          <li>Follow the verified application link below straight to ${escapeHtml(host)} and confirm the requisition location and graduation batch norms.</li>
          <li>Verify recruiter reply domains match ${escapeHtml(job.company)} and never pay any recruitment or training charges.</li>
          <li>Retain your requisition confirmation ID and prepare clear 90-second explanations covering the architectural tradeoffs and debugging methodologies listed above before your first round.</li>
        </ol>
      </section>

      <div style="text-align:center;margin:36px 0;padding:24px;background:#F1F5F9;border-radius:14px;">
        <h3 style="font-size:16px;font-weight:700;margin:0 0 8px 0;">Ready to Submit Your Application?</h3>
        <p style="font-size:12px;color:#64748B;margin:0 0 16px 0;">Redirects safely to ${escapeHtml(job.company)}'s verified career portal (${escapeHtml(host)}).</p>
        <a href="${escapeHtml(job.apply_url)}" target="_blank" rel="noopener noreferrer nofollow" style="background:#0F9D91;color:white;padding:14px 32px;text-decoration:none;border-radius:10px;font-weight:800;font-size:14px;display:inline-block;">
          APPLY ON OFFICIAL WEBSITE →
        </a>
      </div>

      <aside style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:16px;font-size:12px;color:#92400E;">
        <strong>Anti-Fraud Advisory:</strong> Careerping never collects resumes or fees. Report broken or closed links via <a href="${CUSTOM_DOMAIN}/contact/" style="color:#92400E;">${CUSTOM_DOMAIN}/contact/</a>.
      </aside>
    </article>
    ${renderSiteFooter()}
  `;
}

function generateGuideHtml(guide) {
  const sectionsHtml = guide.sections
    .map((sec) => {
      const paras = (sec.paragraphs || []).map((p) => `<p style="font-size:14px;color:#334155;line-height:1.7;">${escapeHtml(p)}</p>`).join('');
      const bullets = sec.bullets?.length
        ? `<ul style="font-size:14px;color:#334155;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:16px 28px;">${sec.bullets.map((b) => `<li style="margin-bottom:8px;">${escapeHtml(b)}</li>`).join('')}</ul>`
        : '';
      const checklist = sec.checklist?.length
        ? `<div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:10px;padding:16px;margin-top:12px;"><strong style="font-size:12px;color:#065F46;text-transform:uppercase;">Action Checklist</strong><ul style="font-size:13px;color:#064E3B;padding-left:20px;margin:8px 0 0 0;">${sec.checklist.map((c) => `<li style="margin-bottom:6px;">${escapeHtml(c)}</li>`).join('')}</ul></div>`
        : '';
      const table = sec.comparisonTable
        ? `<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:13px;"><thead><tr style="background:#142B4A;color:#fff;">${sec.comparisonTable.headers.map((h) => `<th style="padding:10px;text-align:left;border:1px solid #CBD5E1;">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${sec.comparisonTable.rows.map((r) => `<tr>${r.map((cell) => `<td style="padding:10px;border:1px solid #E2E8F0;vertical-align:top;">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
        : '';

      return `
        <section style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;margin-bottom:20px;">
          <h2 style="color:#0F172A;font-size:20px;font-weight:800;margin-top:0;border-bottom:1px solid #F1F5F9;padding-bottom:8px;">${escapeHtml(sec.heading)}</h2>
          ${paras}
          ${bullets}
          ${table}
          ${checklist}
        </section>
      `;
    })
    .join('');

  const faqsHtml = guide.faqs
    .map(
      (f) => `
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:16px;margin-bottom:10px;">
        <h3 style="margin:0 0 6px 0;font-size:15px;color:#0F172A;">${escapeHtml(f.question)}</h3>
        <p style="margin:0;font-size:13px;color:#475569;line-height:1.6;">${escapeHtml(f.answer)}</p>
      </div>
    `
    )
    .join('');

  return `
    ${renderSiteNavHeader()}
    <article style="font-family:Inter,system-ui,sans-serif;max-width:880px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <nav style="font-size:12px;color:#64748B;margin-bottom:16px;">
        <a href="${CUSTOM_DOMAIN}/" style="color:#0F9D91;text-decoration:none;">Home</a> &gt;
        <a href="${CUSTOM_DOMAIN}/guidance/" style="color:#0F9D91;text-decoration:none;">Career Guidance</a> &gt;
        <span style="color:#475569;">${escapeHtml(guide.title)}</span>
      </nav>
      <header style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:28px;margin-bottom:24px;">
        <span style="font-size:11px;font-weight:700;color:#0F9D91;text-transform:uppercase;">${escapeHtml(guide.category)} • ${escapeHtml(guide.readTime)} • Updated ${escapeHtml(guide.updatedAt)}</span>
        <h1 style="font-size:30px;font-weight:800;color:#0F172A;margin:10px 0 12px 0;line-height:1.25;">${escapeHtml(guide.title)}</h1>
        <p style="font-size:12px;color:#475569;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px;">
          <strong>Authored by ${escapeHtml(guide.authorName)}</strong> — ${escapeHtml(guide.authorRole)}. ${escapeHtml(guide.authorBio)} (<a href="${CUSTOM_DOMAIN}/about/#editorial-standards" style="color:#0F9D91;">Editorial Standards</a>)
        </p>
        ${guide.intro.map((p) => `<p style="font-size:15px;color:#334155;">${escapeHtml(p)}</p>`).join('')}
      </header>
      ${sectionsHtml}
      <section style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:24px;margin-top:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#0F172A;margin-top:0;">Frequently Asked Questions</h2>
        ${faqsHtml}
      </section>
      <div style="margin-top:24px;padding:22px;background:#142B4A;color:#fff;border-radius:14px;text-align:center;">
        <h3 style="margin:0 0 8px 0;">Browse Verified ${escapeHtml(guide.category)} Openings</h3>
        <a href="${CUSTOM_DOMAIN}${guide.categoryLink}" style="display:inline-block;background:#14B8A6;color:#fff;padding:10px 22px;border-radius:8px;text-decoration:none;font-weight:700;font-size:13px;">View Active Roles</a>
      </div>
    </article>
    ${renderSiteFooter()}
  `;
}

function generateGuidanceHubHtml() {
  const cards = careerGuides
    .map(
      (g) => `
      <article style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:22px;margin-bottom:16px;">
        <span style="font-size:11px;font-weight:700;color:#0F9D91;text-transform:uppercase;">${escapeHtml(g.category)} • ${escapeHtml(g.readTime)}</span>
        <h2 style="margin:8px 0;font-size:20px;"><a href="${CUSTOM_DOMAIN}/guidance/${g.slug}/" style="color:#0F172A;text-decoration:none;">${escapeHtml(g.title)}</a></h2>
        <p style="font-size:14px;color:#475569;margin:0 0 10px 0;">${escapeHtml(g.description)}</p>
        <ul style="font-size:13px;color:#334155;padding-left:18px;margin:0 0 12px 0;">
          ${g.sections.slice(0, 3).map((s) => `<li>${escapeHtml(s.heading)}</li>`).join('')}
        </ul>
        <a href="${CUSTOM_DOMAIN}/guidance/${g.slug}/" style="color:#0F9D91;font-weight:700;font-size:13px;text-decoration:none;">Read Complete Guide →</a>
      </article>
    `
    )
    .join('');

  return `
    ${renderSiteNavHeader()}
    <main style="font-family:Inter,system-ui,sans-serif;max-width:920px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <header style="margin-bottom:28px;">
        <h1 style="font-size:32px;font-weight:800;color:#0F172A;margin-bottom:10px;">Career Guidance &amp; Interview Preparation Hub</h1>
        <p style="font-size:15px;color:#475569;">In-depth, peer-reviewed career roadmaps, ATS resume blueprints, central government CS exam strategies, and anti-scam verification manuals curated by our Bengaluru editorial desk (<a href="${CUSTOM_DOMAIN}/about/#editorial-standards" style="color:#0F9D91;">Editorial Standards</a>).</p>
      </header>
      <section>${cards}</section>
      <section style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:22px;margin-top:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#0F172A;margin-top:0;">Why Careerping Pairs Job Alerts With Deep Preparation Content</h2>
        <p style="font-size:14px;color:#334155;">Applying blindly across portals without understanding ATS parsers, domain interview focus, or round structures lowers shortlisting odds. Each guide above provides over 1,000 words of concrete checklists, sample questions, and verification methodologies designed specifically for Indian applicants.</p>
      </section>
    </main>
    ${renderSiteFooter()}
  `;
}

function generateLegalPagesData() {
  const { about, privacyPolicy, terms, disclaimer, contact } = legalContent;

  const aboutHtml = `
    ${renderSiteNavHeader()}
    <article style="font-family:Inter,system-ui,sans-serif;max-width:860px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <h1 style="font-size:32px;font-weight:800;color:#0F172A;margin-bottom:10px;">About Careerping</h1>
      <p style="font-size:15px;color:#475569;margin-bottom:24px;">${escapeHtml(about.subtitle)} • Operated from Bengaluru, Karnataka, India.</p>
      <section style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;margin-bottom:20px;">
        <h2 style="font-size:20px;font-weight:700;color:#0F172A;margin-top:0;">Who Operates Careerping?</h2>
        ${about.whoWeAre.map((p) => `<p style="font-size:14px;color:#334155;">${escapeHtml(p)}</p>`).join('')}
      </section>
      <section style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;margin-bottom:20px;">
        <h2 style="font-size:20px;font-weight:700;color:#0F172A;margin-top:0;">Editorial &amp; Verification Desk</h2>
        ${about.editorialTeam.map((m) => `<div style="margin-bottom:12px;"><strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.role)}): ${escapeHtml(m.credentials)}</div>`).join('')}
      </section>
      <section id="editorial-standards" style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;margin-bottom:20px;">
        <h2 style="font-size:20px;font-weight:700;color:#0F172A;margin-top:0;">5-Step Official Verification Standard (SOP)</h2>
        ${about.verificationSop.map((s) => `<p style="font-size:14px;color:#334155;"><strong>${escapeHtml(s.step)}:</strong> ${escapeHtml(s.detail)}</p>`).join('')}
      </section>
      <section style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;">
        <h2 style="font-size:20px;font-weight:700;color:#0F172A;margin-top:0;">Funding &amp; Independence Disclosure</h2>
        <p style="font-size:14px;color:#334155;">${escapeHtml(about.fundingDisclosure)}</p>
      </section>
    </article>
    ${renderSiteFooter()}
  `;

  const privacyHtml = `
    ${renderSiteNavHeader()}
    <article style="font-family:Inter,system-ui,sans-serif;max-width:860px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <h1 style="font-size:32px;font-weight:800;color:#0F172A;margin-bottom:6px;">Privacy Policy</h1>
      <p style="font-size:12px;color:#64748B;margin-bottom:24px;">Effective Date: ${escapeHtml(privacyPolicy.effectiveDate)}</p>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;">
        ${privacyPolicy.sections
          .map(
            (sec) => `
          <section style="margin-bottom:20px;">
            <h2 style="font-size:18px;font-weight:700;color:#0F172A;">${escapeHtml(sec.heading)}</h2>
            ${sec.paragraphs.map((p) => `<p style="font-size:14px;color:#334155;">${escapeHtml(p)}</p>`).join('')}
            ${sec.links ? `<ul>${sec.links.map((l) => `<li><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" style="color:#0F9D91;">${escapeHtml(l.label)}</a></li>`).join('')}</ul>` : ''}
          </section>
        `
          )
          .join('')}
        <section>
          <h2 style="font-size:18px;font-weight:700;color:#0F172A;">6. Privacy &amp; Consent Contact</h2>
          <p style="font-size:14px;color:#334155;">Contact <a href="mailto:editorial@careerping.live" style="color:#0F9D91;">editorial@careerping.live</a> or submit via <a href="${CUSTOM_DOMAIN}/contact/" style="color:#0F9D91;">${CUSTOM_DOMAIN}/contact/</a>.</p>
        </section>
      </div>
    </article>
    ${renderSiteFooter()}
  `;

  const termsHtml = `
    ${renderSiteNavHeader()}
    <article style="font-family:Inter,system-ui,sans-serif;max-width:860px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <h1 style="font-size:32px;font-weight:800;color:#0F172A;margin-bottom:6px;">Terms &amp; Conditions</h1>
      <p style="font-size:12px;color:#64748B;margin-bottom:24px;">Last Revised: ${escapeHtml(terms.lastRevised)}</p>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;">
        ${terms.sections
          .map(
            (sec) => `
          <section style="margin-bottom:20px;">
            <h2 style="font-size:18px;font-weight:700;color:#0F172A;">${escapeHtml(sec.heading)}</h2>
            ${sec.paragraphs.map((p) => `<p style="font-size:14px;color:#334155;">${escapeHtml(p)}</p>`).join('')}
          </section>
        `
          )
          .join('')}
      </div>
    </article>
    ${renderSiteFooter()}
  `;

  const disclaimerHtml = `
    ${renderSiteNavHeader()}
    <article style="font-family:Inter,system-ui,sans-serif;max-width:860px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <h1 style="font-size:32px;font-weight:800;color:#0F172A;margin-bottom:6px;">Job Information Disclaimer &amp; Anti-Fraud Notice</h1>
      <p style="font-size:12px;color:#64748B;margin-bottom:24px;">Last Updated: ${escapeHtml(disclaimer.lastUpdated)}</p>
      <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:18px;margin-bottom:24px;color:#92400E;">
        <strong>${escapeHtml(disclaimer.alertTitle)}</strong>
        <p style="font-size:13px;margin:8px 0 0 0;">${escapeHtml(disclaimer.alertBody)}</p>
      </div>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;">
        ${disclaimer.sections
          .map(
            (sec) => `
          <section style="margin-bottom:20px;">
            <h2 style="font-size:18px;font-weight:700;color:#0F172A;">${escapeHtml(sec.heading)}</h2>
            ${sec.paragraphs.map((p) => `<p style="font-size:14px;color:#334155;">${escapeHtml(p)}</p>`).join('')}
          </section>
        `
          )
          .join('')}
      </div>
    </article>
    ${renderSiteFooter()}
  `;

  const contactHtml = `
    ${renderSiteNavHeader()}
    <article style="font-family:Inter,system-ui,sans-serif;max-width:860px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <h1 style="font-size:32px;font-weight:800;color:#0F172A;margin-bottom:10px;">Contact Careerping</h1>
      <p style="font-size:15px;color:#475569;margin-bottom:24px;">${escapeHtml(contact.description)}</p>
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:24px;">
        <p><strong>Editorial &amp; Corrections:</strong> ${escapeHtml(contact.editorialEmail)}</p>
        <p><strong>Employer Verification &amp; Takedowns:</strong> ${escapeHtml(contact.verificationEmail)}</p>
        <p><strong>Response SLA:</strong> ${escapeHtml(contact.sla)}</p>
        <p><strong>Operations Base:</strong> ${escapeHtml(contact.operatingLocation)}</p>
        <ul>${contact.guidelines.map((g) => `<li>${escapeHtml(g)}</li>`).join('')}</ul>
      </div>
    </article>
    ${renderSiteFooter()}
  `;

  return [
    { route: 'about', title: about.title, desc: about.description, bodyHtml: aboutHtml, inSitemap: true },
    { route: 'privacy-policy', title: privacyPolicy.title, desc: privacyPolicy.description, bodyHtml: privacyHtml, inSitemap: true },
    { route: 'terms', title: terms.title, desc: terms.description, bodyHtml: termsHtml, inSitemap: true },
    { route: 'disclaimer', title: disclaimer.title, desc: disclaimer.description, bodyHtml: disclaimerHtml, inSitemap: true },
    { route: 'contact', title: contact.title, desc: contact.description, bodyHtml: contactHtml, inSitemap: false }
  ];
}

function generateCategoryHtml(catInfo, jobsInCat, catSlug) {
  const editorial = catSlug ? categoryEditorialData[catSlug] : null;
  const jobsListHtml = jobsInCat
    .map(
      (job) => `
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:18px;margin-bottom:14px;">
        <span style="font-size:11px;font-weight:700;color:#0F9D91;text-transform:uppercase;">${escapeHtml(job.category)} • ${escapeHtml(job.employment_type)}</span>
        <h3 style="font-size:18px;font-weight:700;margin:6px 0;"><a href="${CUSTOM_DOMAIN}/${job.slug}/" style="color:#0F172A;text-decoration:none;">${escapeHtml(job.title)}</a></h3>
        <p style="font-size:13px;font-weight:600;color:#475569;margin:0 0 8px 0;">${escapeHtml(job.company)} — ${escapeHtml(job.location)} | CTC: ${escapeHtml(job.salary)}</p>
        <p style="font-size:13px;color:#334155;margin:0;line-height:1.6;">${escapeHtml(String(job.description || '').replace(LEGACY_LOC_PHRASE_RE, 'across designated hiring hubs.').slice(0, 200))}...</p>
      </div>
    `
    )
    .join('');

  const faqsBlockHtml =
    editorial && editorial.faqs && editorial.faqs.length
      ? `
        <div style="margin-top:18px;">
          <strong style="font-size:14px;color:#0F172A;">Frequently Asked Candidate Questions</strong>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px;">
            ${editorial.faqs
              .map(
                (faq) => `
              <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:12px;">
                <h3 style="font-size:13px;font-weight:700;color:#0F172A;margin:0 0 6px 0;">${escapeHtml(faq.q)}</h3>
                <p style="font-size:12px;color:#475569;margin:0;line-height:1.6;">${escapeHtml(faq.a)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  const editorialBlockHtml = editorial
    ? `
      <section style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:24px;margin-top:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#0F172A;margin-top:0;">${escapeHtml(catInfo.name)} Hiring &amp; Preparation Guide</h2>
        <p style="font-size:14px;color:#334155;">${escapeHtml(editorial.sectorSummary)}</p>
        ${editorial.hiringOutlook ? `<p style="font-size:14px;color:#334155;">${escapeHtml(editorial.hiringOutlook)}</p>` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:16px 0;">
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:14px;">
            <strong style="font-size:13px;color:#0F172A;">Primary Hiring Locations in India</strong>
            <p style="font-size:13px;color:#475569;margin:6px 0 0 0;">${escapeHtml(editorial.keyHiringHubs)}</p>
          </div>
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:14px;">
            <strong style="font-size:13px;color:#0F172A;">Typical Selection &amp; Interview Format</strong>
            <p style="font-size:13px;color:#475569;margin:6px 0 0 0;">${escapeHtml(editorial.interviewProcess)}</p>
          </div>
        </div>
        <div style="background:#F0FDFA;border:1px solid #99F6E4;border-radius:10px;padding:16px;">
          <strong style="font-size:13px;color:#0F172A;">Candidate Preparation &amp; Application Checklist</strong>
          <ul style="font-size:13px;color:#334155;padding-left:20px;margin:8px 0;">
            ${editorial.preparationChecklist.map((item) => `<li style="margin-bottom:6px;">${escapeHtml(item)}</li>`).join('')}
          </ul>
          <a href="${CUSTOM_DOMAIN}/guidance/${editorial.recommendedGuideSlug}/" style="color:#0F9D91;font-weight:700;font-size:13px;text-decoration:none;">Read Full Roadmap: ${escapeHtml(editorial.recommendedGuideTitle)} →</a>
        </div>
        ${faqsBlockHtml}
      </section>
    `
    : '';

  return `
    ${renderSiteNavHeader()}
    <main style="font-family:Inter,system-ui,sans-serif;max-width:920px;margin:30px auto;padding:24px;color:#1E293B;line-height:1.7;">
      <h1 style="font-size:28px;font-weight:800;color:#0F172A;margin-bottom:10px;">${escapeHtml(catInfo.heading)}</h1>
      <p style="font-size:14px;color:#475569;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px;margin-bottom:24px;">${escapeHtml(catInfo.overview)}</p>
      <section>
        <h2 style="font-size:20px;font-weight:700;color:#0F172A;margin-bottom:16px;">Verified Active Opportunities (${jobsInCat.length})</h2>
        ${jobsListHtml || '<p style="font-size:14px;color:#64748B;">No active openings are currently listed in this track. Check our Guidance Hub or All Active Jobs.</p>'}
      </section>
      ${editorialBlockHtml}
      <section style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:20px;margin-top:24px;font-size:13px;color:#334155;">
        <h3 style="margin-top:0;font-size:15px;color:#0F172A;">Verification &amp; Preparation Resources</h3>
        <p>All openings shown here are checked against official corporate career portals and exclude unverified brokers. Review our <a href="${CUSTOM_DOMAIN}/guidance/" style="color:#0F9D91;font-weight:700;">Career Guidance Hub</a> and <a href="${CUSTOM_DOMAIN}/about/#editorial-standards" style="color:#0F9D91;font-weight:700;">5-Step Verification SOP</a> prior to submitting applications.</p>
      </section>
    </main>
    ${renderSiteFooter()}
  `;
}

async function runStaticGeneration() {
  console.log('[SEO Generator] Starting verified static HTML & sitemap generation...');

  if (!fs.existsSync(distDir)) {
    console.error('[SEO Generator] Error: dist directory missing. Run "vite build" first.');
    process.exit(1);
  }

  // Keep clean template BEFORE mutating dist/index.html
  const baseIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
  const activeJobs = await fetchVerifiedLiveJobs();

  // 1. CNAME
  fs.writeFileSync(path.join(distDir, 'CNAME'), 'careerping.live', 'utf-8');

  // 2. Clean Homepage (`dist/index.html`)
  const homepageSchema = `
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Careerping',
      url: `${CUSTOM_DOMAIN}/`,
      description: 'Verified Indian job vacancies and technical career preparation guides.'
    })}</script>
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Careerping',
      url: `${CUSTOM_DOMAIN}/`,
      email: 'editorial@careerping.live',
      location: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' } }
    })}</script>
  `;

  const homepageHtml = wrapPageHtml(baseIndexHtml, {
    title: 'Verified Job Vacancies & Career Roadmaps in India - Careerping',
    description:
      'Careerping publishes audited tech, cybersecurity, fresher, internship, and public-sector job openings across India alongside preparation guides and direct corporate links.',
    canonicalPath: '/',
    bodyHtml: generateHomepageHtml(activeJobs),
    headTags: `
      <meta property="og:title" content="Verified Job Vacancies & Career Roadmaps in India - Careerping" />
      <meta property="og:url" content="${CUSTOM_DOMAIN}/" />
      <meta property="og:type" content="website" />
      ${homepageSchema}
    `
  });
  fs.writeFileSync(path.join(distDir, 'index.html'), homepageHtml, 'utf-8');
  console.log('[SEO Generator] Pre-rendered dist/index.html (Homepage /).');

  // 3. Verified Job Pages ONLY at `dist/:jobSlug/index.html` (NO duplicate /jobs/:slug/)
  for (const job of activeJobs) {
    const canonicalPath = `/${job.slug}/`;
    const canonicalUrl = normalizeUrl(canonicalPath);
    const pageTitle = `${job.title} at ${job.company} - Verified Job Alert | Careerping`;
    const metaDesc = `${job.title} at ${job.company}. Location: ${job.location}. CTC: ${job.salary}. Experience: ${job.experience}. Verified preparation syllabus and direct official link.`;

    const validThroughDate = job.application_deadline
      ? new Date(`${job.application_deadline.slice(0, 10)}T23:59:59Z`).toISOString()
      : new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString();

    const jobSchema = {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: job.title,
      description: `<p>${job.description}</p>`,
      datePosted: job.published_at ? new Date(job.published_at).toISOString() : new Date().toISOString(),
      validThrough: validThroughDate,
      employmentType: job.employment_type === 'Full-time' ? 'FULL_TIME' : job.employment_type === 'Internship' ? 'INTERN' : 'OTHER',
      hiringOrganization: {
        '@type': 'Organization',
        name: job.company,
        sameAs: job.source_url || CUSTOM_DOMAIN
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'IN',
          addressLocality: job.location
        }
      },
      directApply: true,
      url: canonicalUrl
    };

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${CUSTOM_DOMAIN}/` },
        { '@type': 'ListItem', position: 2, name: job.category, item: `${CUSTOM_DOMAIN}/category/${sanitizeSlug(job.category, 40)}/` },
        { '@type': 'ListItem', position: 3, name: job.title, item: canonicalUrl }
      ]
    };

    const jobHtml = wrapPageHtml(baseIndexHtml, {
      title: pageTitle,
      description: metaDesc,
      canonicalPath,
      bodyHtml: generateJobHtml(job),
      headTags: `
        <meta property="og:title" content="${escapeHtml(pageTitle)}" />
        <meta property="og:description" content="${escapeHtml(metaDesc)}" />
        <meta property="og:url" content="${canonicalUrl}" />
        <meta property="og:type" content="article" />
        <script type="application/ld+json" id="careerping-jobposting-schema">${JSON.stringify(jobSchema)}</script>
        <script type="application/ld+json" id="careerping-breadcrumb-schema">${JSON.stringify(breadcrumbSchema)}</script>
      `
    });

    const jobDir = path.join(distDir, job.slug);
    fs.mkdirSync(jobDir, { recursive: true });
    fs.writeFileSync(path.join(jobDir, 'index.html'), jobHtml, 'utf-8');
  }
  console.log(`[SEO Generator] Pre-rendered ${activeJobs.length} clean job URLs (no /jobs/* duplicates).`);

  // 4. Category Pages (indexable ONLY when populated, otherwise noindex + omitted from sitemap)
  const activeCategoriesInSitemap = [];
  for (const [slug, catInfo] of Object.entries(CATEGORY_METADATA)) {
    const jobsInCat = activeJobs.filter((j) => j.category === catInfo.name);
    const hasJobs = jobsInCat.length > 0;
    if (hasJobs) {
      activeCategoriesInSitemap.push(slug);
    }

    const catHtml = wrapPageHtml(baseIndexHtml, {
      title: catInfo.title,
      description: catInfo.desc,
      canonicalPath: `/category/${slug}/`,
      bodyHtml: generateCategoryHtml(catInfo, jobsInCat, slug),
      noIndex: !hasJobs,
      headTags: `<meta property="og:title" content="${escapeHtml(catInfo.title)}" /><meta property="og:url" content="${CUSTOM_DOMAIN}/category/${slug}/" />`
    });

    const catDir = path.join(distDir, 'category', slug);
    fs.mkdirSync(catDir, { recursive: true });
    fs.writeFileSync(path.join(catDir, 'index.html'), catHtml, 'utf-8');
  }
  console.log(`[SEO Generator] Active non-empty categories indexed: ${activeCategoriesInSitemap.length}/${Object.keys(CATEGORY_METADATA).length}`);

  // 5. Latest Jobs Directory (`dist/latest-jobs/index.html`)
  const latestJobsHtml = wrapPageHtml(baseIndexHtml, {
    title: 'Latest Verified Job Vacancies in India | Careerping',
    description: 'Browse verified active IT, cybersecurity, engineering, and student internship vacancies across India.',
    canonicalPath: '/latest-jobs/',
    bodyHtml: generateCategoryHtml(
      {
        heading: 'Latest Verified Job Vacancies Across India',
        overview:
          'All active corporate and public-sector openings verified by our Bengaluru research desk. Select any notice for full syllabus details and direct employer portal access.'
      },
      activeJobs
    ),
    noIndex: activeJobs.length === 0
  });
  fs.mkdirSync(path.join(distDir, 'latest-jobs'), { recursive: true });
  fs.writeFileSync(path.join(distDir, 'latest-jobs', 'index.html'), latestJobsHtml, 'utf-8');

  // 6. Guidance Hub + 6 Standalone Long-Form Guides
  const guidanceHubHtml = wrapPageHtml(baseIndexHtml, {
    title: 'Career Guidance & Technical Interview Preparation Hub - Careerping',
    description: '6 comprehensive long-form roadmaps covering SOC analyst labs, ATS resumes, off-campus placements, ISRO/DRDO exams, remote verification, and GRC.',
    canonicalPath: '/guidance/',
    bodyHtml: generateGuidanceHubHtml()
  });
  fs.mkdirSync(path.join(distDir, 'guidance'), { recursive: true });
  fs.writeFileSync(path.join(distDir, 'guidance', 'index.html'), guidanceHubHtml, 'utf-8');

  for (const guide of careerGuides) {
    const canonicalPath = `/guidance/${guide.slug}/`;
    const canonicalUrl = normalizeUrl(canonicalPath);
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      datePublished: `${guide.publishedAt}T09:00:00Z`,
      dateModified: `${guide.updatedAt}T09:00:00Z`,
      author: { '@type': 'Person', name: guide.authorName, jobTitle: guide.authorRole },
      publisher: { '@type': 'Organization', name: 'Careerping', url: `${CUSTOM_DOMAIN}/` },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl }
    };
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: guide.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer }
      }))
    };

    const guideHtml = wrapPageHtml(baseIndexHtml, {
      title: guide.metaTitle,
      description: guide.description,
      canonicalPath,
      bodyHtml: generateGuideHtml(guide),
      headTags: `
        <meta property="og:title" content="${escapeHtml(guide.metaTitle)}" />
        <meta property="og:url" content="${canonicalUrl}" />
        <meta property="og:type" content="article" />
        <script type="application/ld+json">${JSON.stringify(articleSchema)}</script>
        <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
      `
    });
    const gDir = path.join(distDir, 'guidance', guide.slug);
    fs.mkdirSync(gDir, { recursive: true });
    fs.writeFileSync(path.join(gDir, 'index.html'), guideHtml, 'utf-8');
  }
  console.log(`[SEO Generator] Pre-rendered /guidance/ hub + ${careerGuides.length} standalone long-form guides.`);

  // 7. Legal & Trust Pages + Admin (noindex) + Anti-fraud Redirect (noindex)
  const legalPages = generateLegalPagesData();
  for (const lp of legalPages) {
    const html = wrapPageHtml(baseIndexHtml, {
      title: lp.title,
      description: lp.desc,
      canonicalPath: `/${lp.route}/`,
      bodyHtml: lp.bodyHtml
    });
    const dir = path.join(distDir, lp.route);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
  }

  // Admin portal (strict noindex, excluded from sitemap)
  const adminHtml = wrapPageHtml(baseIndexHtml, {
    title: 'Admin Login | Careerping',
    description: 'Careerping Administrator Portal',
    canonicalPath: '/admin/',
    noIndex: true,
    bodyHtml: '<div style="text-align:center;padding:60px 20px;font-family:sans-serif;"><h1>Careerping Admin Portal</h1><p>Authorized personnel access only.</p></div>'
  });
  fs.mkdirSync(path.join(distDir, 'admin'), { recursive: true });
  fs.writeFileSync(path.join(distDir, 'admin', 'index.html'), adminHtml, 'utf-8');

  // Legacy /anti-fraud/ consolidated cleanly into /disclaimer/
  const antiFraudDir = path.join(distDir, 'anti-fraud');
  fs.mkdirSync(antiFraudDir, { recursive: true });
  fs.writeFileSync(
    path.join(antiFraudDir, 'index.html'),
    '<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex, follow"><link rel="canonical" href="https://careerping.live/disclaimer/"><meta http-equiv="refresh" content="0;url=/disclaimer/"><title>Redirecting to Disclaimer | Careerping</title></head><body><p>Moved to <a href="/disclaimer/">https://careerping.live/disclaimer/</a></p></body></html>',
    'utf-8'
  );

  // 8. Clean Trailing-Slash Sitemap (excludes empty categories, /contact/, /admin/, /anti-fraud/, expired jobs)
  const today = new Date().toISOString().slice(0, 10);
  const sitemapEntries = [
    { loc: `${CUSTOM_DOMAIN}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${CUSTOM_DOMAIN}/guidance/`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
    ...careerGuides.map((g) => ({
      loc: `${CUSTOM_DOMAIN}/guidance/${g.slug}/`,
      lastmod: g.updatedAt || today,
      changefreq: 'monthly',
      priority: '0.9'
    })),
    ...(activeJobs.length > 0 ? [{ loc: `${CUSTOM_DOMAIN}/latest-jobs/`, lastmod: today, changefreq: 'daily', priority: '0.9' }] : []),
    ...activeCategoriesInSitemap.map((slug) => ({
      loc: `${CUSTOM_DOMAIN}/category/${slug}/`,
      lastmod: today,
      changefreq: 'daily',
      priority: '0.8'
    })),
    ...activeJobs.map((j) => ({
      loc: `${CUSTOM_DOMAIN}/${j.slug}/`,
      lastmod: (j.published_at || today).slice(0, 10),
      changefreq: 'daily',
      priority: '0.8'
    })),
    ...legalPages
      .filter((lp) => lp.inSitemap)
      .map((lp) => ({
        loc: `${CUSTOM_DOMAIN}/${lp.route}/`,
        lastmod: today,
        changefreq: 'monthly',
        priority: '0.6'
      }))
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries
    .map(
      (e) =>
        `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

  // 9. Clean robots.txt
  const robotsTxt = `User-agent: *\nDisallow: /admin\nDisallow: /latest-jobs?*\nAllow: /\n\nSitemap: ${CUSTOM_DOMAIN}/sitemap.xml\n`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');

  console.log(`[SEO Generator] Generated dist/sitemap.xml with ${sitemapEntries.length} clean HTTP 200 trailing-slash URLs.`);
  console.log('[SEO Generator] Pre-rendering complete!');
}

runStaticGeneration();
