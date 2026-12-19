export type Stage = 'entry' | 'mid' | 'senior' | 'lead';

export type ScoreResult = {
  overall: number;
  worth: number;
  factors: {
    headline: number;
    experience: number;
    skills: number;
    network: number;
    activity: number;
  };
  band: string;
  bandColor: string;
};

export type ProfileData = {
  url: string;
  slug: string;
  displayName: string;
  headline: string;
  estimatedStage: Stage;
  score: ScoreResult;
  generatedAt: string;
  source?: 'url' | 'pdf';
  pdfStats?: {
    positions: number;
    education: number;
    skills: number;
    certifications: number;
    awards: number;
    languages: number;
  };
};

export type LeaderboardEntry = {
  id: string;
  displayName: string;
  slug: string;
  headline: string;
  score: number;
  worth: number;
  band: string;
  joinedAt: string;
};
