import { ParsedProfile } from '../pdf-parser';
import { ScoreResult } from '../types';

// ═══════════════════════════════════════════════════════════════════
// Company prestige tiers
// ═══════════════════════════════════════════════════════════════════

const MEGA_COMPANIES = [
  'google', 'alphabet', 'apple', 'amazon', 'microsoft', 'meta',
  'facebook', 'nvidia', 'tesla', 'berkshire hathaway',
];

const FAANG_PLUS = [
  'netflix', 'uber', 'airbnb', 'stripe', 'palantir', 'salesforce',
  'oracle', 'adobe', 'linkedin', 'spotify', 'twitter', 'bytedance',
  'tiktok', 'snap', 'intel', 'qualcomm', 'ibm', 'openai', 'anthropic',
  'databricks', 'snowflake', 'coinbase', 'shopify', 'square', 'block inc',
  'dropbox', 'slack', 'zoom', 'vmware', 'cisco', 'dell', 'sap',
  'atlassian', 'twilio', 'datadog', 'cloudflare', 'figma', 'notion',
  'vercel', 'hashicorp', 'elastic', 'mongodb', 'confluent', 'samsung',
  'sony', 'spacex', 'pinterest', 'doordash', 'lyft', 'robinhood',
  'plaid', 'roblox', 'epic games', 'riot games', 'valve',
];

const TOP_FINANCE = [
  'goldman sachs', 'morgan stanley', 'jpmorgan', 'jp morgan',
  'blackrock', 'citadel', 'two sigma', 'jane street', 'de shaw',
  'd.e. shaw', 'bridgewater', 'kkr', 'blackstone', 'barclays',
  'deutsche bank', 'credit suisse', 'ubs', 'hsbc', 'citi', 'citibank',
  'wells fargo', 'bank of america', 'mckinsey', 'bain & company',
  'bain', 'bcg', 'boston consulting', 'tower research', 'jump trading',
  'virtu', 'optiver', 'imc trading', 'susquehanna', 'point72',
  'millennium', 'ares', 'apollo', 'carlyle', 'sequoia', 'a16z',
  'andreessen', 'tiger global', 'coatue',
];

const MAJOR_COMPANIES = [
  'deloitte', 'pwc', 'kpmg', 'ernst & young', 'accenture',
  'tcs', 'tata consultancy', 'infosys', 'wipro', 'hcl', 'cognizant',
  'tech mahindra', 'reliance', 'adani', 'mahindra', 'bajaj', 'flipkart',
  'razorpay', 'cred', 'swiggy', 'zomato', 'paytm', 'ola', 'meesho',
  'phonepe', 'bharti', 'larsen', 'bosch', 'siemens', 'general electric',
  'procter', 'unilever', 'nestle', 'coca-cola', 'pepsi', 'boeing',
  'lockheed', 'toyota', 'bmw', 'volkswagen', 'mercedes', 'ford',
  'disney', 'warner', 'comcast', 'verizon', 'at&t',
];

// ═══════════════════════════════════════════════════════════════════
// Education prestige
// ═══════════════════════════════════════════════════════════════════

const ELITE_SCHOOLS = [
  'mit', 'stanford', 'harvard', 'caltech', 'princeton', 'yale',
  'columbia', 'oxford', 'cambridge', 'eth zurich', 'carnegie mellon',
];

const PRESTIGE_SCHOOLS = [
  'iit', 'nit', 'iiit', 'bits', 'iisc', 'iim', 'isb', 'xlri',
  'jadavpur', 'berkeley', 'cornell', 'penn', 'duke', 'georgia tech',
  'university of california', 'national institute', 'imperial college',
  'london school', 'michigan', 'illinois', 'purdue',
  'university of toronto', 'tsinghua', 'peking', 'nus', 'nanyang',
  'university of waterloo', 'manipal', 'vit', 'fms', 'jbims',
  'spjain', 'srm', 'amity',
];

// ═══════════════════════════════════════════════════════════════════
// Industry & skill keywords
// ═══════════════════════════════════════════════════════════════════

const QUANT_KW = [
  'quantitative', 'quant', 'algorithmic trading', 'systematic trading',
  'portfolio manager', 'prop trading', 'market maker', 'market making',
  'high frequency', 'hft',
];
const AI_ML_KW = [
  'artificial intelligence', 'machine learning', 'deep learning',
  'nlp', 'computer vision', 'generative ai', 'llm', 'transformer',
  'neural network', 'reinforcement learning',
];
const FINTECH_KW = [
  'fintech', 'investment banking', 'private equity', 'venture capital',
  'asset management', 'hedge fund', 'wealth management',
];
const BLOCKCHAIN_KW = [
  'blockchain', 'web3', 'crypto', 'solidity', 'defi', 'smart contract',
];
const SECURITY_KW = [
  'cybersecurity', 'security engineer', 'infosec',
  'penetration testing', 'threat intelligence',
];
const CLOUD_KW = [
  'cloud architect', 'aws solutions', 'azure architect',
  'devops', 'kubernetes', 'sre', 'site reliability', 'platform engineer',
];

const PREMIUM_CERTS = [
  'aws', 'amazon web services', 'google cloud', 'gcp', 'azure',
  'cfa', 'frm', 'cpa', 'pmp', 'cissp', 'ceh', 'ccna', 'ccnp',
  'professional scrum', 'togaf', 'six sigma',
];

const TECH_BUZZ = [
  'ai', 'ml', 'machine learning', 'deep learning', 'data science',
  'cloud', 'aws', 'blockchain', 'fullstack', 'full-stack', 'devops',
  'cybersecurity', 'nlp', 'computer vision', 'robotics', 'iot',
  'kubernetes', 'microservices', 'saas', 'fintech', 'web3',
];

// ═══════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function getTotalMonths(experience: ParsedProfile['experience']): number {
  let total = 0;
  for (const exp of experience) {
    const m = exp.duration.match(/(\d+)\s*month/);
    const y = exp.duration.match(/(\d+)\s*year/);
    total += (m ? parseInt(m[1]) : 0) + (y ? parseInt(y[1]) * 12 : 0);
  }
  return total;
}

function parseDurationMonths(duration: string): number {
  const m = duration.match(/(\d+)\s*month/);
  const y = duration.match(/(\d+)\s*year/);
  return (m ? parseInt(m[1]) : 0) + (y ? parseInt(y[1]) * 12 : 0);
}

// ═══════════════════════════════════════════════════════════════════
// STEP 1 — Career stage detection
// ═══════════════════════════════════════════════════════════════════

type CareerStage = 'student' | 'early' | 'mid' | 'senior' | 'executive';

function isStudentPosition(exp: ParsedProfile['experience'][number]): boolean {
  const t = exp.title.toLowerCase();
  if (
    /\bintern\b|\btrainee\b|\bvolunteer\b|\bstudent\b|\bapprentice\b|\bambassador\b|\bcampus\b|\bresearch assistant\b|\bteaching assistant\b|\bcoordinator\b/.test(
      t
    )
  )
    return true;
  const months = parseDurationMonths(exp.duration);
  if (months > 0 && months <= 6) return true;
  return false;
}

function detectCareerStage(profile: ParsedProfile): CareerStage {
  if (profile.experience.length === 0) return 'student';
  const totalMonths = getTotalMonths(profile.experience);
  const years = totalMonths / 12;
  const studentCount = profile.experience.filter((e) =>
    isStudentPosition(e)
  ).length;
  const ratio = studentCount / profile.experience.length;
  const avgMonths = totalMonths / profile.experience.length;

  if (ratio > 0.4 && years < 5) return 'student';
  if (ratio > 0.3 && avgMonths < 8) return 'student';
  if (years < 2) return 'student';
  if (avgMonths < 7 && years < 6) return 'student';
  if (years < 5) return 'early';
  if (years < 10) return 'mid';
  if (years < 18) return 'senior';
  return 'executive';
}

// ═══════════════════════════════════════════════════════════════════
// STEP 2 — Role tier (gated by career stage)
// ═══════════════════════════════════════════════════════════════════

type RoleTier =
  | 'intern'
  | 'ic'
  | 'senior_ic'
  | 'manager'
  | 'director'
  | 'vp'
  | 'csuite'
  | 'founder';

function detectRoleTier(
  profile: ParsedProfile,
  stage: CareerStage
): RoleTier {
  const allTitles = profile.experience.map((e) => e.title.toLowerCase());

  if (stage === 'student') {
    return 'ic';
  }

  const stageGate: Record<CareerStage, number> = {
    student: 0,
    early: 1,
    mid: 2,
    senior: 3,
    executive: 4,
  };
  const stageVal = stageGate[stage];

  const tiers: { tier: RoleTier; minStage: number; patterns: RegExp[] }[] = [
    {
      tier: 'csuite',
      minStage: 2,
      patterns: [
        /\bceo\b/,
        /\bchief executive/,
        /\bcto\b/,
        /\bcoo\b/,
        /\bcfo\b/,
        /\bcpo\b/,
        /\bcmo\b/,
        /\bcio\b/,
        /\bchief\s+\w+\s+officer/,
      ],
    },
    {
      tier: 'founder',
      minStage: 1,
      patterns: [/\bfounder\b/, /\bco-founder\b/, /\bcofounder\b/],
    },
    {
      tier: 'vp',
      minStage: 2,
      patterns: [
        /\bsvp\b/,
        /\bevp\b/,
        /\bsenior\s+vice\s+president\b/,
        /\bvp\b/,
        /\bvice\s*president\b/,
      ],
    },
    {
      tier: 'director',
      minStage: 2,
      patterns: [
        /\bmanaging\s+director\b/,
        /\bdirector\b/,
        /\bhead\s+of\b/,
        /\bprincipal\b/,
        /\bpartner\b/,
        /\bdistinguished\b/,
      ],
    },
    {
      tier: 'manager',
      minStage: 1,
      patterns: [
        /\bsenior\s+manager\b/,
        /\bgeneral\s+manager\b/,
        /\bmanager\b/,
        /\bteam\s+lead\b/,
        /\btech\s+lead\b/,
        /\bengineering\s+lead\b/,
      ],
    },
    {
      tier: 'senior_ic',
      minStage: 1,
      patterns: [
        /\bsenior\b/,
        /\bstaff\b/,
        /\bsr\.?\s/,
        /\blead\b/,
        /\barchitect\b/,
        /\bfellow\b/,
      ],
    },
  ];

  for (const t of tiers) {
    if (stageVal < t.minStage) continue;
    if (allTitles.some((title) => t.patterns.some((p) => p.test(title)))) {
      return t.tier;
    }
  }

  if (stage === 'senior' || stage === 'executive') return 'senior_ic';
  return 'ic';
}

// ═══════════════════════════════════════════════════════════════════
// STEP 3 — Base value matrix (stage x role)
// ═══════════════════════════════════════════════════════════════════

function getBaseValue(stage: CareerStage, role: RoleTier): number {
  const m: Record<CareerStage, Record<RoleTier, number>> = {
    student: {
      intern: 10_000,
      ic: 14_000,
      senior_ic: 14_000,
      manager: 18_000,
      director: 18_000,
      vp: 18_000,
      csuite: 18_000,
      founder: 18_000,
    },
    early: {
      intern: 18_000,
      ic: 28_000,
      senior_ic: 35_000,
      manager: 42_000,
      director: 48_000,
      vp: 48_000,
      csuite: 55_000,
      founder: 45_000,
    },
    mid: {
      intern: 28_000,
      ic: 45_000,
      senior_ic: 58_000,
      manager: 68_000,
      director: 88_000,
      vp: 100_000,
      csuite: 125_000,
      founder: 105_000,
    },
    senior: {
      intern: 45_000,
      ic: 65_000,
      senior_ic: 82_000,
      manager: 98_000,
      director: 135_000,
      vp: 165_000,
      csuite: 210_000,
      founder: 185_000,
    },
    executive: {
      intern: 60_000,
      ic: 82_000,
      senior_ic: 105_000,
      manager: 125_000,
      director: 165_000,
      vp: 210_000,
      csuite: 290_000,
      founder: 260_000,
    },
  };
  return m[stage][role];
}

// ═══════════════════════════════════════════════════════════════════
// STEP 4 — Company prestige multiplier (varies with role tier)
// ═══════════════════════════════════════════════════════════════════

type CompanyTier = 'mega' | 'faang' | 'top_finance' | 'major' | 'unknown';

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesAnyCompany(
  text: string,
  companies: string[]
): boolean {
  return companies.some((c) => {
    const re = new RegExp(`\\b${escapeRegex(c)}\\b`, 'i');
    return re.test(text);
  });
}

function detectCompanyTier(
  experience: ParsedProfile['experience']
): CompanyTier {
  const companyNames = experience
    .map((e) => e.company.toLowerCase())
    .join(' | ');
  if (matchesAnyCompany(companyNames, MEGA_COMPANIES)) return 'mega';
  if (matchesAnyCompany(companyNames, FAANG_PLUS)) return 'faang';
  if (matchesAnyCompany(companyNames, TOP_FINANCE)) return 'top_finance';
  if (matchesAnyCompany(companyNames, MAJOR_COMPANIES)) return 'major';
  return 'unknown';
}

function getCompanyMultiplier(
  companyTier: CompanyTier,
  role: RoleTier
): number {
  const m: Record<CompanyTier, Record<RoleTier, number>> = {
    unknown: {
      intern: 1.0,
      ic: 1.0,
      senior_ic: 1.0,
      manager: 1.0,
      director: 1.0,
      vp: 1.0,
      csuite: 1.0,
      founder: 1.0,
    },
    major: {
      intern: 1.2,
      ic: 1.2,
      senior_ic: 1.3,
      manager: 1.4,
      director: 1.6,
      vp: 1.9,
      csuite: 2.5,
      founder: 3.0,
    },
    top_finance: {
      intern: 1.5,
      ic: 1.8,
      senior_ic: 2.3,
      manager: 2.8,
      director: 3.8,
      vp: 5.0,
      csuite: 9.0,
      founder: 14.0,
    },
    faang: {
      intern: 1.5,
      ic: 2.0,
      senior_ic: 2.5,
      manager: 3.2,
      director: 4.5,
      vp: 7.0,
      csuite: 12.0,
      founder: 22.0,
    },
    mega: {
      intern: 2.0,
      ic: 2.5,
      senior_ic: 3.2,
      manager: 4.0,
      director: 5.5,
      vp: 9.0,
      csuite: 18.0,
      founder: 40.0,
    },
  };
  return m[companyTier][role];
}

// ═══════════════════════════════════════════════════════════════════
// STEP 5 — Industry multiplier
// ═══════════════════════════════════════════════════════════════════

function getIndustryMultiplier(profile: ParsedProfile): number {
  const blob = [
    ...profile.skills,
    profile.headline,
    ...profile.experience.map((e) => `${e.title} ${e.description}`),
  ]
    .join(' ')
    .toLowerCase();

  if (QUANT_KW.some((k) => blob.includes(k))) return 1.6;
  if (AI_ML_KW.some((k) => blob.includes(k))) return 1.35;
  if (FINTECH_KW.some((k) => blob.includes(k))) return 1.25;
  if (BLOCKCHAIN_KW.some((k) => blob.includes(k))) return 1.15;
  if (SECURITY_KW.some((k) => blob.includes(k))) return 1.12;
  if (CLOUD_KW.some((k) => blob.includes(k))) return 1.1;
  return 1.0;
}

// ═══════════════════════════════════════════════════════════════════
// STEP 6 — Education bonus (ADDITIVE, not multiplicative)
// ═══════════════════════════════════════════════════════════════════

function getEducationBonus(education: ParsedProfile['education']): number {
  if (education.length === 0) return 0;
  const blob = education
    .map((e) => `${e.institution} ${e.degree}`)
    .join(' ')
    .toLowerCase();

  const isElite = ELITE_SCHOOLS.some((k) => blob.includes(k));
  const isPrestige = PRESTIGE_SCHOOLS.some((k) => blob.includes(k));
  const hasPhd = /ph\.?d|doctorate/i.test(blob);
  const hasMba = /\bmba\b/i.test(blob);
  const hasMasters = /master|m\.s\b|m\.tech|m\.sc/i.test(blob);

  if (hasPhd && isElite) return 30_000;
  if (hasMba && isElite) return 25_000;
  if (hasPhd && isPrestige) return 22_000;
  if (hasMba && isPrestige) return 20_000;
  if (hasMasters && isElite) return 20_000;
  if (isElite) return 15_000;
  if (hasMasters && isPrestige) return 14_000;
  if (isPrestige) return 10_000;
  if (hasPhd) return 15_000;
  if (hasMba) return 12_000;
  if (hasMasters) return 8_000;
  return 0;
}

// ═══════════════════════════════════════════════════════════════════
// STEP 7 — Impact bonus (ADDITIVE, capped)
// ═══════════════════════════════════════════════════════════════════

function getImpactBonus(profile: ParsedProfile): number {
  let bonus = 0;

  const premCerts = profile.certifications.filter((c) =>
    PREMIUM_CERTS.some((k) => c.toLowerCase().includes(k))
  ).length;
  bonus += Math.min(premCerts * 1500, 6000);

  const otherCerts = profile.certifications.length - premCerts;
  bonus += Math.min(Math.max(0, otherCerts) * 300, 1500);

  bonus += Math.min(profile.awards.length * 400, 2000);

  const awardBlob = profile.awards.join(' ').toLowerCase();
  if (
    /forbes|time 100|nobel|turing|fields medal|national award/i.test(
      awardBlob
    )
  )
    bonus += 5000;
  else if (
    /scholar|fellowship|winner|gold|outstanding|merit/i.test(awardBlob)
  )
    bonus += 1000;

  bonus += Math.min(profile.languages.length * 300, 900);

  const companies = new Set(
    profile.experience
      .map((e) => e.company.toLowerCase().trim())
      .filter(Boolean)
  );
  if (companies.size >= 6) bonus += 3000;
  else if (companies.size >= 3) bonus += 1500;

  return bonus;
}

// ═══════════════════════════════════════════════════════════════════
// Factor scores (0-100 for display gauges) — recalibrated
// ═══════════════════════════════════════════════════════════════════

function scoreHeadline(profile: ParsedProfile): number {
  if (!profile.headline) return 15;
  let s = 30;
  if (profile.headline.length > 50) s += 12;
  else if (profile.headline.length > 25) s += 6;
  const pipes = (profile.headline.match(/\|/g) || []).length;
  s += Math.min(pipes * 5, 12);
  const hl = profile.headline.toLowerCase();
  if (
    /\b(building|leading|founded|creator|architecting|scaling)\b/.test(hl)
  )
    s += 10;
  if (
    [...ELITE_SCHOOLS, ...PRESTIGE_SCHOOLS].some((k) => hl.includes(k))
  )
    s += 8;
  if (TECH_BUZZ.some((k) => hl.includes(k))) s += 5;
  return clamp(s, 15, 100);
}

function scoreExperience(profile: ParsedProfile): number {
  const count = profile.experience.length;
  if (count === 0) return 10;

  let s = Math.min(count * 5, 25);

  const totalMonths = getTotalMonths(profile.experience);
  if (totalMonths > 180) s += 30;
  else if (totalMonths > 120) s += 25;
  else if (totalMonths > 60) s += 20;
  else if (totalMonths > 36) s += 14;
  else if (totalMonths > 18) s += 10;
  else if (totalMonths > 6) s += 6;
  else s += 2;

  const allTitles = profile.experience.map((e) => e.title.toLowerCase());

  const strongLeadership = allTitles.some((t) =>
    /\bceo\b|\bcto\b|\bcoo\b|\bcfo\b|\bvp\b|\bvice president\b|\bdirector\b|\bfounder\b|\bchief\b/.test(
      t
    )
  );
  const midLeadership =
    !strongLeadership &&
    allTitles.some((t) =>
      /\bmanager\b|\bteam lead\b|\btech lead\b|\bhead of\b|\bprincipal\b/.test(
        t
      )
    );
  const weakLeadership =
    !strongLeadership &&
    !midLeadership &&
    allTitles.some((t) =>
      /\bcoordinator\b|\bpresident\b|\bsecretary\b|\btreasurer\b/.test(t)
    );

  if (strongLeadership) s += 18;
  else if (midLeadership) s += 12;
  else if (weakLeadership) s += 5;

  if (profile.experience.some((e) => e.description.length > 20)) s += 6;

  const locs = new Set(
    profile.experience.map((e) => e.location).filter(Boolean)
  );
  if (locs.size > 2) s += 5;
  else if (locs.size > 1) s += 3;

  return clamp(s, 10, 100);
}

function scoreEducation(profile: ParsedProfile): number {
  if (profile.education.length === 0) return 15;
  let s = 28;
  if (profile.education.length > 1) s += 6;
  const blob = profile.education
    .map((e) => `${e.institution} ${e.degree}`.toLowerCase())
    .join(' ');
  if (ELITE_SCHOOLS.some((k) => blob.includes(k))) s += 22;
  else if (PRESTIGE_SCHOOLS.some((k) => blob.includes(k))) s += 15;
  if (/ph\.?d|doctorate/i.test(blob)) s += 18;
  else if (/master|m\.s|m\.tech|mba/i.test(blob)) s += 12;
  else if (/bachelor|b\.s|b\.e|b\.tech|bs/i.test(blob)) s += 5;
  if (
    /data science|computer|information|software|electrical|mechanical/i.test(
      blob
    )
  )
    s += 6;
  return clamp(s, 15, 100);
}

function scoreSkillsCerts(profile: ParsedProfile): number {
  let s = 15;
  s += Math.min(profile.skills.length * 7, 21);
  s += Math.min(profile.certifications.length * 4, 14);
  const allSkills = profile.skills.join(' ').toLowerCase();
  const hits = TECH_BUZZ.filter((k) => allSkills.includes(k)).length;
  s += Math.min(hits * 4, 12);
  return clamp(s, 15, 100);
}

function scoreRecognition(profile: ParsedProfile): number {
  let s = 15;
  s += Math.min(profile.awards.length * 4, 16);
  s += Math.min(profile.languages.length * 4, 10);
  const awardBlob = profile.awards.join(' ').toLowerCase();
  if (
    /scholar|fellowship|winner|topper|gold|outstanding|national|international/i.test(
      awardBlob
    )
  )
    s += 10;
  return clamp(s, 12, 100);
}

// ═══════════════════════════════════════════════════════════════════
// Main export
// ═══════════════════════════════════════════════════════════════════

export function generateScoreFromPDF(profile: ParsedProfile): ScoreResult {
  const headline = scoreHeadline(profile);
  const experience = scoreExperience(profile);
  const education = scoreEducation(profile);
  const skills = scoreSkillsCerts(profile);
  const recognition = scoreRecognition(profile);

  const overall = Math.round(
    headline * 0.15 +
      experience * 0.3 +
      education * 0.2 +
      skills * 0.2 +
      recognition * 0.15
  );

  // ── Market-based worth ──
  const stage = detectCareerStage(profile);
  const role = detectRoleTier(profile, stage);
  const base = getBaseValue(stage, role);

  const companyTier = detectCompanyTier(profile.experience);
  const companyMult = getCompanyMultiplier(companyTier, role);
  const industryMult = getIndustryMultiplier(profile);

  const eduBonus = getEducationBonus(profile.education);
  const impactBonus = getImpactBonus(profile);

  const rawWorth =
    base * companyMult * industryMult + eduBonus + impactBonus;
  const worth = Math.max(10_000, Math.round(rawWorth / 1000) * 1000);

  let band: string;
  let bandColor: string;
  if (worth >= 5_000_000) {
    band = 'Golden Orbit';
    bandColor = '#F7DEA0';
  } else if (worth >= 1_000_000) {
    band = 'Blue Chip';
    bandColor = '#245BFF';
  } else if (worth >= 300_000) {
    band = 'Night Shift';
    bandColor = '#7F9DFF';
  } else if (worth >= 75_000) {
    band = 'Gold Spark';
    bandColor = '#C9A657';
  } else {
    band = 'First Light';
    bandColor = '#A9B6D5';
  }

  return {
    overall,
    worth,
    factors: {
      headline,
      experience,
      skills,
      network: education,
      activity: recognition,
    },
    band,
    bandColor,
  };
}
