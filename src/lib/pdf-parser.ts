export type ParsedProfile = {
  name: string;
  headline: string;
  location: string;
  skills: string[];
  languages: string[];
  certifications: string[];
  awards: string[];
  experience: {
    company: string;
    title: string;
    duration: string;
    location: string;
    description: string;
  }[];
  education: {
    institution: string;
    degree: string;
    years: string;
  }[];
};

const SECTION_HEADERS = [
  'Contact',
  'Top Skills',
  'Languages',
  'Certifications',
  'Honors-Awards',
  'Experience',
  'Education',
  'Summary',
  'Volunteer Experience',
  'Projects',
  'Publications',
  'Organizations',
  'Courses',
];

function splitSections(text: string): Record<string, string> {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const sections: Record<string, string[]> = {};
  let current = '_header';
  sections[current] = [];

  for (const line of lines) {
    if (SECTION_HEADERS.includes(line)) {
      current = line;
      sections[current] = [];
    } else {
      if (!sections[current]) sections[current] = [];
      sections[current].push(line);
    }
  }

  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(sections)) {
    result[key] = val.join('\n');
  }
  return result;
}

function parseExperience(text: string): ParsedProfile['experience'] {
  if (!text) return [];
  const lines = text.split('\n').filter(Boolean);
  const positions: ParsedProfile['experience'][number][] = [];
  const current: Partial<ParsedProfile['experience'][number]> = {};
  const datePattern = /^(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\s*-/;
  const durationPattern = /\(\d+\s+(?:month|year|months|years)\)/;
  const pagePattern = /^Page\s+\d+\s+of\s+\d+/;

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (pagePattern.test(line)) { i++; continue; }

    if (datePattern.test(line)) {
      if (current.company) {
        positions.push({ ...current } as ParsedProfile['experience'][number]);
      }

      const durMatch = line.match(durationPattern);
      const dur = durMatch ? durMatch[0] : '';

      let company = '';
      let title = '';
      if (i >= 2) {
        company = lines[i - 2] || '';
        title = lines[i - 1] || '';
      } else if (i >= 1) {
        company = lines[i - 1] || '';
      }

      if (pagePattern.test(company)) company = '';
      if (pagePattern.test(title)) title = '';

      current.company = company;
      current.title = title;
      current.duration = dur;
      current.location = '';
      current.description = '';

      i++;
      while (i < lines.length && !datePattern.test(lines[i]) && !pagePattern.test(lines[i])) {
        const next = lines[i];
        if (
          !current.location &&
          (next.includes(',') || next.includes('India') || next.includes('States') || next.includes('Area')) &&
          next.length < 80
        ) {
          current.location = next;
        } else if (
          next !== current.company &&
          next !== current.title &&
          !SECTION_HEADERS.includes(next)
        ) {
          if (current.description) current.description += ' ';
          current.description += next;
        }

        if (SECTION_HEADERS.includes(lines[i + 1])) break;
        i++;
      }
    } else {
      i++;
    }
  }

  if (current.company) {
    positions.push({ ...current } as ParsedProfile['experience'][number]);
  }

  return positions.filter((p) => p.company && p.company.length > 1);
}

function parseEducation(text: string): ParsedProfile['education'] {
  if (!text) return [];
  const lines = text.split('\n').filter(Boolean).filter((l) => !/^Page\s+\d+/.test(l));
  const entries: ParsedProfile['education'][number][] = [];

  for (let i = 0; i < lines.length; i++) {
    const next = lines[i + 1] || '';
    if (next.match(/Bachelor|Master|B\.|M\.|Ph\.?D|MBA|BS|BA|BE|B\.?tech|MS|MA|Associate|Diploma|ISC|ICSE|Class|HSC|CBSE/i)) {
      const yearsMatch = next.match(/\((\d{4}\s*-\s*\d{4})\)/);
      entries.push({
        institution: lines[i],
        degree: next.replace(/\s*·.*$/, '').trim(),
        years: yearsMatch ? yearsMatch[1] : '',
      });
      i++;
    }
  }

  return entries;
}

function parseList(text: string): string[] {
  if (!text) return [];
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^Page\s+\d+/.test(l));
}

export function parseLinkedInPDF(text: string): ParsedProfile {
  const sections = splitSections(text);
  const header = sections['_header'] || '';
  const headerLines = header.split('\n').filter(Boolean).filter((l) => !/^Page\s+\d+/.test(l));

  let name = '';
  let headline = '';
  let location = '';

  const allLines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const expIdx = allLines.indexOf('Experience');

  if (expIdx >= 3) {
    location = allLines[expIdx - 1] || '';

    let nameIdx = -1;
    for (let i = expIdx - 2; i >= Math.max(0, expIdx - 8); i--) {
      const line = allLines[i];
      if (/^Page\s+\d+/.test(line)) continue;
      const words = line.split(/\s+/);
      const isName = words.length >= 2 && words.length <= 4
        && words.every((w) => /^[A-Z]/.test(w))
        && !/[|@,]/.test(line)
        && !/\d/.test(line)
        && line.length < 40;
      if (isName) { nameIdx = i; break; }
    }

    if (nameIdx >= 0) {
      name = allLines[nameIdx];
      const headlineParts = allLines.slice(nameIdx + 1, expIdx - 1);
      headline = headlineParts.join(' ');
    } else {
      name = allLines[expIdx - 3] || '';
      headline = allLines[expIdx - 2] || '';
    }
  }

  if (!name && headerLines.length > 0) {
    name = headerLines[0];
    headline = headerLines[1] || '';
    location = headerLines[2] || '';
  }

  return {
    name: name.trim(),
    headline: headline.trim(),
    location: location.trim(),
    skills: parseList(sections['Top Skills'] || ''),
    languages: parseList(sections['Languages'] || ''),
    certifications: parseList(sections['Certifications'] || ''),
    awards: parseList(sections['Honors-Awards'] || ''),
    experience: parseExperience(sections['Experience'] || ''),
    education: parseEducation(sections['Education'] || ''),
  };
}

export function extractSlugFromPDF(text: string): string | null {
  const singleLine = text.replace(/\n/g, '');
  const match = singleLine.match(/linkedin\.com\/in\/([a-zA-Z0-9_-]+)/);
  return match ? match[1].toLowerCase() : null;
}
