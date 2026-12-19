export interface SkillGroup {
  id: string;
  label: string;
  tagline: string;
  accent: string;
  items: {
    name: string;
    context: string;
  }[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  visualTheme: 'ai-voice' | 'waveform' | 'sql-linter';
  description: string;
  stack: string[];
  features: string[];
  thumbnail?: string;
  video?: string;
  videoPlaybackRate?: number;
  liveUrl?: string;
  liveLabel?: string;
  githubUrl?: string;
  placeholderNotes?: string[];
}

export interface JourneyNode {
  id: string;
  period: string;
  type: 'Education' | 'Milestone' | 'Certification' | 'Internship';
  title: string;
  organization: string;
  location: string;
  highlight?: string;
  summary: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  category: 'Languages' | 'AI Systems';
  issuer?: string;
  issuedDate?: string;
  verifiedSummary: string;
  image?: string;
  isEditablePlaceholder?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  mode: string;
  period: string;
  durationLabel: string;
  stack: string[];
  highlights: string[];
  editablePrompts: string[];
}
