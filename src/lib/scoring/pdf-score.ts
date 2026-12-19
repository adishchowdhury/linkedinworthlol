import { ParsedProfile } from '../pdf-parser';
import { ScoreResult } from '../types';

const PRESTIGE_KEYWORDS = [
  'iit', 'nit', 'iiit', 'bits', 'jadavpur', 'mit', 'stanford', 'harvard',
  'oxford', 'cambridge', 'berkeley', 'carnegie', 'caltech', 'princeton',
  'yale', 'columbia', 'cornell', 'penn', 'duke', 'georgia tech',
  'university of california', 'eth zurich', 'national institute',
];

const LEADERSHIP_TITLES = [
  'founder', 'co-founder', 'ceo', 'cto', 'coo', 'cfo', 'cpo',
  'director', 'vp', 'vice president', 'head of', 'lead', 'manager',
  'principal', 'chief', 'partner', 'president', 'coordinator',
];

const TECH_BUZZ = [
  'ai', 'ml', 'machine learning', 'deep learning', 'data science',
  'cloud', 'aws', 'blockchain', 'fullstack', 'full-stack', 'devops',
  'cybersecurity', 'nlp', 'computer vision', 'robotics', 'iot',
  'kubernetes', 'microservices', 'saas', 'fintech', 'web3',
];

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function scoreHeadline(profile: ParsedProfile): number {
  if (!profile.headline) return 20;
  let s = 40;
  if (profile.headline.length > 50) s += 15;
  else if (profile.headline.length > 25) s += 8;

  const pipes = (profile.headline.match(/\|/g) || []).length;
  s += Math.min(pipes * 6, 18);

  const hl = profile.headline.toLowerCase();
  if (/\b(building|leading|founded|creator|architecting)\b/.test(hl)) s += 10;
  if (PRESTIGE_KEYWORDS.some((k) => hl.includes(k))) s += 10;
  if (TECH_BUZZ.some((k) => hl.includes(k))) s += 5;

  return clamp(s, 20, 100);
}

function scoreExperience(profile: ParsedProfile): number {
  const count = profile.experience.length;
  if (count === 0) return 15;

  let s = Math.min(count * 8, 35);

  let totalMonths = 0;
  for (const exp of profile.experience) {
    const m = exp.duration.match(/(\d+)\s*month/);
    const y = exp.duration.match(/(\d+)\s*year/);
    totalMonths += (m ? parseInt(m[1]) : 0) + (y ? parseInt(y[1]) * 12 : 0);
  }

  if (totalMonths > 60) s += 25;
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
  if (PRESTIGE_KEYWORDS.some((k) => allText.includes(k))) s += 20;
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
  if (/scholar|fellowship|winner|topper|gold|outstanding|national/i.test(allAwards)) s += 15;

  return clamp(s, 20, 100);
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

  let band: string;
  let bandColor: string;
  if (overall >= 95) {
    band = 'Golden Orbit';
    bandColor = '#F7DEA0';
  } else if (overall >= 80) {
    band = 'Blue Chip';
    bandColor = '#245BFF';
  } else if (overall >= 60) {
    band = 'Night Shift';
    bandColor = '#7F9DFF';
  } else if (overall >= 40) {
    band = 'Gold Spark';
    bandColor = '#C9A657';
  } else {
    band = 'First Light';
    bandColor = '#A9B6D5';
  }

  const worth = overall * 1000;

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
