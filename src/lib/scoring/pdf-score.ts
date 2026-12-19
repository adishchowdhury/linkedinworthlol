import { ParsedProfile } from '../pdf-parser';
import { ScoreResult } from '../types';

const FAANG_PLUS = [
  'google', 'alphabet', 'meta', 'facebook', 'apple', 'amazon', 'netflix',
  'microsoft', 'nvidia', 'tesla', 'uber', 'airbnb', 'stripe', 'palantir',
  'salesforce', 'oracle', 'adobe', 'linkedin', 'spotify', 'twitter',
  'bytedance', 'tiktok', 'snap', 'intel', 'qualcomm', 'ibm', 'openai',
  'anthropic', 'databricks', 'snowflake', 'coinbase', 'shopify', 'square',
  'block inc', 'dropbox', 'slack', 'zoom', 'vmware', 'cisco', 'dell',
  'sap', 'atlassian', 'twilio', 'datadog', 'cloudflare', 'figma',
  'notion', 'vercel', 'hashicorp', 'elastic', 'mongodb', 'confluent',
];

const CONSULTING_FINANCE = [
  'mckinsey', 'bain', 'bcg', 'boston consulting', 'goldman sachs',
  'morgan stanley', 'jpmorgan', 'jp morgan', 'blackrock', 'citadel',
  'two sigma', 'jane street', 'de shaw', 'bridgewater', 'kkr',
  'blackstone', 'barclays', 'deutsche bank', 'credit suisse', 'ubs',
  'hsbc', 'citi', 'citibank', 'wells fargo', 'bank of america',
  'deloitte', 'pwc', 'kpmg', 'ernst & young', 'accenture',
];

const MAJOR_COMPANIES = [
  'tcs', 'tata consultancy', 'infosys', 'wipro', 'hcl', 'cognizant',
  'tech mahindra', 'reliance', 'adani', 'mahindra', 'bajaj', 'flipkart',
  'razorpay', 'cred', 'swiggy', 'zomato', 'paytm', 'ola', 'meesho',
  'phonepe', 'bharti', 'larsen', 'bosch', 'siemens', 'general electric',
  'procter', 'unilever', 'nestle', 'coca-cola', 'pepsi', 'boeing',
  'lockheed', 'spacex', 'samsung', 'sony', 'toyota', 'bmw',
];

const ELITE_SCHOOLS = [
  'mit', 'stanford', 'harvard', 'caltech', 'princeton', 'yale',
  'columbia', 'oxford', 'cambridge', 'eth zurich', 'carnegie mellon',
];

const PRESTIGE_SCHOOLS = [
  'iit', 'nit', 'iiit', 'bits', 'jadavpur', 'berkeley', 'cornell',
  'penn', 'duke', 'georgia tech', 'university of california',
  'national institute', 'imperial college', 'london school', 'michigan',
  'illinois', 'purdue', 'university of toronto', 'tsinghua', 'peking',
  'nus', 'nanyang', 'isb', 'iim', 'xlri', 'fms', 'jbims', 'spjain',
  'university of waterloo', 'iisc', 'vit', 'manipal',
];

const LEADERSHIP_TITLES = [
  'founder', 'co-founder', 'ceo', 'cto', 'coo', 'cfo', 'cpo',
  'director', 'vp', 'vice president', 'head of', 'lead', 'manager',
  'principal', 'chief', 'partner', 'president', 'coordinator',
];

const AI_ML = ['ai', 'artificial intelligence', 'machine learning', 'deep learning', 'nlp', 'computer vision', 'generative ai', 'llm', 'transformer', 'neural network'];
const FINTECH_KW = ['fintech', 'quantitative', 'quant', 'trading', 'hedge fund', 'investment banking', 'private equity', 'venture capital', 'asset management'];
const CLOUD_INFRA = ['cloud', 'aws', 'azure', 'gcp', 'devops', 'kubernetes', 'infrastructure', 'sre', 'site reliability', 'platform engineer'];
const SECURITY_KW = ['cybersecurity', 'security engineer', 'infosec', 'penetration testing', 'threat', 'soc analyst'];
const BLOCKCHAIN_KW = ['blockchain', 'web3', 'crypto', 'solidity', 'defi', 'smart contract'];

const TECH_BUZZ = [
  'ai', 'ml', 'machine learning', 'deep learning', 'data science',
  'cloud', 'aws', 'blockchain', 'fullstack', 'full-stack', 'devops',
  'cybersecurity', 'nlp', 'computer vision', 'robotics', 'iot',
  'kubernetes', 'microservices', 'saas', 'fintech', 'web3',
];

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

// ── Factor scores (0-100 for display bars) ──

function scoreHeadline(profile: ParsedProfile): number {
  if (!profile.headline) return 20;
  let s = 40;
  if (profile.headline.length > 50) s += 15;
  else if (profile.headline.length > 25) s += 8;
  const pipes = (profile.headline.match(/\|/g) || []).length;
  s += Math.min(pipes * 6, 18);
  const hl = profile.headline.toLowerCase();
  if (/\b(building|leading|founded|creator|architecting|scaling)\b/.test(hl)) s += 10;
  if ([...ELITE_SCHOOLS, ...PRESTIGE_SCHOOLS].some((k) => hl.includes(k))) s += 10;
  if (TECH_BUZZ.some((k) => hl.includes(k))) s += 5;
  return clamp(s, 20, 100);
}

function scoreExperience(profile: ParsedProfile): number {
  const count = profile.experience.length;
  if (count === 0) return 15;
  let s = Math.min(count * 8, 35);
  const totalMonths = getTotalMonths(profile.experience);
  if (totalMonths > 120) s += 30;
  else if (totalMonths > 60) s += 25;
  else if (totalMonths > 24) s += 18;
  else if (totalMonths > 12) s += 12;
  else if (totalMonths > 6) s += 8;
  else s += 3;
  const hasLeadership = profile.experience.some((e) =>
    LEADERSHIP_TITLES.some((t) => e.title.toLowerCase().includes(t))
  );
  if (hasLeadership) s += 15;
  const hasDescriptions = profile.experience.some((e) => e.description.length > 20);
  if (hasDescriptions) s += 8;
  const locations = new Set(profile.experience.map((e) => e.location).filter(Boolean));
  if (locations.size > 1) s += 5;
  return clamp(s, 15, 100);
}

function scoreEducation(profile: ParsedProfile): number {
  if (profile.education.length === 0) return 20;
  let s = 35;
  if (profile.education.length > 1) s += 10;
  const allText = profile.education.map((e) => `${e.institution} ${e.degree}`.toLowerCase()).join(' ');
  if (ELITE_SCHOOLS.some((k) => allText.includes(k))) s += 25;
  else if (PRESTIGE_SCHOOLS.some((k) => allText.includes(k))) s += 20;
  if (/master|m\.s|m\.tech|mba|ph\.?d/i.test(allText)) s += 15;
  if (/bachelor|b\.s|b\.e|b\.tech|bs/i.test(allText)) s += 8;
  if (/data science|computer|information|software|electrical|mechanical/i.test(allText)) s += 8;
  return clamp(s, 20, 100);
}

function scoreSkillsCerts(profile: ParsedProfile): number {
  let s = 20;
  s += Math.min(profile.skills.length * 12, 36);
  s += Math.min(profile.certifications.length * 8, 24);
  const allSkills = profile.skills.join(' ').toLowerCase();
  const buzzHits = TECH_BUZZ.filter((k) => allSkills.includes(k)).length;
  s += Math.min(buzzHits * 5, 15);
  return clamp(s, 20, 100);
}

function scoreRecognition(profile: ParsedProfile): number {
  let s = 25;
  s += Math.min(profile.awards.length * 10, 30);
  s += Math.min(profile.languages.length * 10, 25);
  const allAwards = profile.awards.join(' ').toLowerCase();
  if (/scholar|fellowship|winner|topper|gold|outstanding|national|international/i.test(allAwards)) s += 15;
  return clamp(s, 20, 100);
}

// ── Market-based valuation engine ──

function getTotalMonths(experience: ParsedProfile['experience']): number {
  let totalMonths = 0;
  for (const exp of experience) {
    const m = exp.duration.match(/(\d+)\s*month/);
    const y = exp.duration.match(/(\d+)\s*year/);
    totalMonths += (m ? parseInt(m[1]) : 0) + (y ? parseInt(y[1]) * 12 : 0);
  }
  return totalMonths;
}

function determineSeniority(experience: ParsedProfile['experience']): number {
  const allTitles = experience.map((e) => e.title.toLowerCase());

  const tiers: { base: number; patterns: RegExp[] }[] = [
    { base: 380000, patterns: [/\bceo\b/, /\bchief executive/] },
    { base: 320000, patterns: [/\bcto\b/, /\bcoo\b/, /\bcfo\b/, /\bcpo\b/, /\bcmo\b/, /\bcio\b/, /\bchief\s/] },
    { base: 280000, patterns: [/\bfounder\b/, /\bco-founder\b/, /\bcofounder\b/] },
    { base: 240000, patterns: [/\bsvp\b/, /\bevp\b/, /\bsenior\s+vice\s+president\b/] },
    { base: 210000, patterns: [/\bvp\b/, /\bvice\s*president\b/] },
    { base: 180000, patterns: [/\bmanaging\s+director\b/, /\bgeneral\s+manager\b/] },
    { base: 165000, patterns: [/\bdirector\b/] },
    { base: 150000, patterns: [/\bhead\s+of\b/, /\bprincipal\b/, /\bpartner\b/, /\bfellow\b/, /\bdistinguished\b/] },
    { base: 125000, patterns: [/\bsenior\s+manager\b/, /\bprogram\s+manager\b/] },
    { base: 105000, patterns: [/\bmanager\b/, /\blead\b/, /\bteam\s+lead\b/, /\btech\s+lead\b/] },
    { base: 90000, patterns: [/\bcoordinator\b/, /\bpresident\b/] },
    { base: 80000, patterns: [/\bsenior\b/, /\bstaff\b/, /\bsr\.?\s/] },
  ];

  for (const t of tiers) {
    if (allTitles.some((title) => t.patterns.some((p) => p.test(title)))) {
      return t.base;
    }
  }

  if (experience.length >= 4) return 60000;
  if (experience.length >= 1) return 38000;
  return 18000;
}

function experienceMultiplier(totalMonths: number): number {
  const years = totalMonths / 12;
  if (years >= 30) return 3.5;
  if (years >= 25) return 3.0;
  if (years >= 20) return 2.5;
  if (years >= 15) return 2.0;
  if (years >= 10) return 1.6;
  if (years >= 7) return 1.35;
  if (years >= 5) return 1.15;
  if (years >= 3) return 1.0;
  if (years >= 1) return 0.85;
  return 0.7;
}

function educationMultiplier(education: ParsedProfile['education']): number {
  if (education.length === 0) return 0.90;
  const allText = education.map((e) => `${e.institution} ${e.degree}`).join(' ').toLowerCase();
  const isElite = ELITE_SCHOOLS.some((k) => allText.includes(k));
  const isPrestige = PRESTIGE_SCHOOLS.some((k) => allText.includes(k));
  const hasPhd = /ph\.?d|doctorate/i.test(allText);
  const hasMba = /\bmba\b/i.test(allText);
  const hasMasters = /master|m\.s\b|m\.tech|m\.sc/i.test(allText);

  let mult = 1.0;
  if (hasPhd && isElite) mult = 1.40;
  else if (hasMba && isElite) mult = 1.35;
  else if (hasPhd && isPrestige) mult = 1.30;
  else if (hasMba && isPrestige) mult = 1.28;
  else if (hasMasters && isElite) mult = 1.28;
  else if (isElite) mult = 1.25;
  else if (hasMasters && isPrestige) mult = 1.22;
  else if (isPrestige) mult = 1.18;
  else if (hasPhd) mult = 1.22;
  else if (hasMba) mult = 1.18;
  else if (hasMasters) mult = 1.12;

  if (education.length >= 3) mult += 0.05;
  return mult;
}

function companyMultiplier(experience: ParsedProfile['experience']): number {
  const all = experience.map((e) => `${e.company} ${e.description}`.toLowerCase()).join(' ');
  if (FAANG_PLUS.some((c) => all.includes(c))) return 1.45;
  if (CONSULTING_FINANCE.some((c) => all.includes(c))) return 1.35;
  if (MAJOR_COMPANIES.some((c) => all.includes(c))) return 1.15;
  return 1.0;
}

function industryMultiplier(profile: ParsedProfile): number {
  const allText = [
    ...profile.skills,
    profile.headline,
    ...profile.experience.map((e) => `${e.title} ${e.description}`),
  ].join(' ').toLowerCase();
  if (AI_ML.some((k) => allText.includes(k))) return 1.30;
  if (FINTECH_KW.some((k) => allText.includes(k))) return 1.25;
  if (BLOCKCHAIN_KW.some((k) => allText.includes(k))) return 1.20;
  if (SECURITY_KW.some((k) => allText.includes(k))) return 1.18;
  if (CLOUD_INFRA.some((k) => allText.includes(k))) return 1.15;
  return 1.0;
}

function impactMultiplier(profile: ParsedProfile): number {
  let mult = 1.0;
  mult += Math.min(profile.awards.length * 0.025, 0.15);
  mult += Math.min(profile.certifications.length * 0.02, 0.12);
  mult += Math.min(profile.languages.length * 0.02, 0.08);
  const allAwards = profile.awards.join(' ').toLowerCase();
  if (/scholar|fellowship|winner|national|international|gold|outstanding|topper|merit/i.test(allAwards)) mult += 0.06;
  return mult;
}

function diversityBonus(profile: ParsedProfile): number {
  let bonus = 1.0;
  const uniqueCompanies = new Set(
    profile.experience.map((e) => e.company.toLowerCase().trim()).filter(Boolean)
  );
  if (uniqueCompanies.size >= 6) bonus += 0.12;
  else if (uniqueCompanies.size >= 4) bonus += 0.08;
  else if (uniqueCompanies.size >= 2) bonus += 0.04;
  const locations = new Set(profile.experience.map((e) => e.location).filter(Boolean));
  if (locations.size >= 3) bonus += 0.08;
  else if (locations.size >= 2) bonus += 0.04;
  return bonus;
}

export function generateScoreFromPDF(profile: ParsedProfile): ScoreResult {
  const headline = scoreHeadline(profile);
  const experience = scoreExperience(profile);
  const education = scoreEducation(profile);
  const skills = scoreSkillsCerts(profile);
  const recognition = scoreRecognition(profile);

  const overall = Math.round(
    headline * 0.15 +
    experience * 0.30 +
    education * 0.20 +
    skills * 0.20 +
    recognition * 0.15
  );

  const base = determineSeniority(profile.experience);
  const totalMonths = getTotalMonths(profile.experience);
  const expMult = experienceMultiplier(totalMonths);
  const eduMult = educationMultiplier(profile.education);
  const compMult = companyMultiplier(profile.experience);
  const indMult = industryMultiplier(profile);
  const impMult = impactMultiplier(profile);
  const divBonus = diversityBonus(profile);

  const rawWorth = base * expMult * eduMult * compMult * indMult * impMult * divBonus;
  const worth = Math.max(10000, Math.round(rawWorth / 1000) * 1000);

  let band: string;
  let bandColor: string;
  if (worth >= 1000000) {
    band = 'Golden Orbit';
    bandColor = '#F7DEA0';
  } else if (worth >= 500000) {
    band = 'Blue Chip';
    bandColor = '#245BFF';
  } else if (worth >= 200000) {
    band = 'Night Shift';
    bandColor = '#7F9DFF';
  } else if (worth >= 75000) {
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
