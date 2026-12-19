import type {
  CertificationItem,
  ExperienceItem,
  JourneyNode,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio';

export const PROFILE = {
  name: 'Assees Ahamed A',
  initials: 'AA',
  role: 'Computer Science & Engineering · Software & AI Developer',
  location: 'Trichy, Tamil Nadu, India',
  email: 'asseesahamed@gmail.com',
  phone: '+91 9360497619',
  linkedin: 'https://linkedin.com/in/AsseesAhamed',
  github: 'https://github.com/AsseesAhamed',
  resumeUrl: '/Assees_Ahamed_A_Resume.pdf',
  /**
   * Place your actual portrait photograph at:
   * public/assets/profile-portrait.jpg
   * Never replaced with AI-generated imagery.
   */
  portraitPath: '/assets/profile-portrait.jpg',
  heroHeadline: 'Building Ideas Into Intelligent Digital Experiences.',
  heroSubheadline:
    'Passionate about engineering meaningful software experiences through programming, problem-solving, and emerging technologies.',
  contactHeadline: "Have an Interesting Problem? Let's Build Something.",
};

export const ABOUT_PILLARS = [
  {
    id: 'academics',
    index: '01',
    title: 'Engineering Foundation',
    caption: 'B.E. Computer Science & Engineering · CGPA 8.33',
    body: 'Grounded in core computer science principles—Object-Oriented Programming, Data Structures, DBMS, and Computer Networks—at J.J College Of Engineering And Technology (Anna University).',
    tags: ['Anna University', 'CGPA 8.33', '2023 – 2027'],
  },
  {
    id: 'ai-systems',
    index: '02',
    title: 'Intelligent Software & ML',
    caption: 'Bridging classical code with Generative AI & ML',
    body: 'From audio signal classification with Librosa and Scikit-learn to voice-driven technical interview simulation and RAG workflows, I enjoy turning abstract machine learning ideas into usable interfaces.',
    tags: ['Machine Learning', 'Generative AI', 'Voice & Vision'],
  },
  {
    id: 'craft',
    index: '03',
    title: 'Continuous Builder Mindset',
    caption: 'Full-stack execution & rapid prototyping',
    body: 'Combining Java, Python, React, and cloud platforms like AWS and Supabase while actively expanding depth across AI-assisted engineering workflows and production web architecture.',
    tags: ['Java & Python', 'React & Web', 'AWS & Supabase'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming',
    label: 'Programming',
    tagline: 'Core languages for systems, algorithms, and software design',
    accent: '#FF5A1F',
    items: [
      { name: 'Java', context: 'OOP, collections, multithreading, Spring Boot' },
      { name: 'Python', context: 'ML pipelines, scripting, audio & vision systems' },
      { name: 'C', context: 'Structured programming & foundational algorithms' },
      { name: 'C++', context: 'Object-oriented problem solving & data structures' },
    ],
  },
  {
    id: 'web',
    label: 'Web Development',
    tagline: 'Interactive interfaces and responsive frontend engineering',
    accent: '#E0440C',
    items: [
      { name: 'HTML', context: 'Semantic, accessible document architecture' },
      { name: 'CSS', context: 'Responsive layouts, motion & visual craft' },
      { name: 'JavaScript', context: 'Interactive client logic & async workflows' },
      { name: 'React', context: 'Component-driven UI engineering' },
    ],
  },
  {
    id: 'database',
    label: 'Database',
    tagline: 'Relational modeling, querying, and structured persistence',
    accent: '#121212',
    items: [
      { name: 'Oracle SQL', context: 'Relational queries, joins & schema design' },
      { name: 'DBMS', context: 'Normalization, transactions & indexing concepts' },
      { name: 'MySQL', context: 'Application persistence in full-stack builds' },
    ],
  },
  {
    id: 'ai-ml',
    label: 'AI & Machine Learning',
    tagline: 'Applied intelligence from acoustic signals to generative systems',
    accent: '#FF5A1F',
    items: [
      { name: 'Machine Learning', context: 'Classification, feature engineering & evaluation' },
      { name: 'Deep Learning', context: 'Neural architectures & representation learning' },
      { name: 'TensorFlow', context: 'Model training & experimentation' },
      { name: 'Generative AI', context: 'LLM-powered interactive user experiences' },
      { name: 'RAG', context: 'Retrieval-augmented context grounding' },
      { name: 'NumPy & Pandas', context: 'Numerical computing & tabular data prep' },
      { name: 'Librosa & Scikit-learn', context: 'MFCC audio extraction & ML classifiers' },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    tagline: 'Daily developer workflow and modern engineering environments',
    accent: '#57534E',
    items: [
      { name: 'Git', context: 'Version control, branching & clean history' },
      { name: 'GitHub', context: 'Collaboration & repository hosting' },
      { name: 'VS Code', context: 'Primary extensible code workspace' },
      { name: 'Antigravity', context: 'Agentic development & rapid prototyping' },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'skillora',
    index: '01',
    title: 'Skillora — AI Interviewer',
    subtitle: 'Voice-Driven Technical Interview Simulator',
    category: 'AI & Full-Stack Application',
    visualTheme: 'ai-voice',
    description:
      'An intelligent AI-powered interview preparation platform designed to simulate real-time technical interviews with voice interaction, multi-level difficulty progression, automated answer evaluation, and structured feedback reports.',
    stack: ['Java', 'Spring Boot', 'React.js', 'MySQL', 'Generative AI', 'Speech Interaction'],
    features: [
      'Real-time AI technical interview simulation across multiple difficulty levels',
      'Voice-based interaction allowing candidates to respond naturally through speech',
      'Automated answer evaluation measuring relevance, accuracy, and technical depth',
      'Structured performance reports highlighting scores and improvement areas',
    ],
    thumbnail: '/assets/projects/skillora.png',
    video: '/assets/projects/skillora.mp4',
    videoPlaybackRate: 2,
    liveUrl: 'https://ai.studio/apps/c74e82d4-62d0-4913-99f7-11deb5d812eb',
    liveLabel: 'Launch AI Studio Prototype',
    githubUrl: 'https://github.com/asseesahamed-dev/AI-Interview',
    placeholderNotes: [
      'Editable: Add architecture notes or highlight metrics once verified in src/data/portfolio.ts',
    ],
  },
  {
    id: 'voice-gender',
    index: '02',
    title: 'VoxSense — Voice Gender Recognition',
    subtitle: 'Acoustic Signal Processing & ML Classifier',
    category: 'Machine Learning · Python',
    visualTheme: 'waveform',
    description:
      'A Python and machine learning pipeline that processes raw audio signals, extracts acoustic features such as MFCC, pitch, and frequency, and classifies voice categories with evaluated prediction models.',
    stack: ['Python', 'Machine Learning', 'Librosa', 'Scikit-learn'],
    features: [
      'Audio signal preprocessing and acoustic feature extraction (MFCC, pitch, frequency)',
      'Machine learning classification models trained to distinguish vocal patterns',
      'Systematic model evaluation to analyze and improve prediction accuracy',
    ],
    thumbnail: '/assets/projects/voice-gender.jpg',
    video: '/assets/projects/voice-gender.mp4',
    videoPlaybackRate: 2,
    githubUrl: 'https://github.com/asseesahamed-dev/voicegender',
    placeholderNotes: [
      'Editable: Add dataset notes or demo video link in src/data/portfolio.ts',
    ],
  },
  {
    id: 'sql-query-linter',
    index: '03',
    title: 'SQL Query Linter and Style Fixer',
    subtitle: 'Automated SQL Analysis, Validation & Formatting',
    category: 'Developer Tooling · Python & SQL',
    visualTheme: 'sql-linter',
    description:
      'A Python and SQLGlot query analysis tool that detects syntax errors, validates formatting consistency and query structure, and provides automated feedback to help developers write cleaner, more reliable SQL queries.',
    stack: ['Python', 'SQL', 'SQLGlot'],
    features: [
      'Detects SQL syntax errors and identifies common SQL coding issues',
      'Automated validation checking syntax, formatting consistency, and query structure',
      'Actionable suggestions to improve query readability and maintain coding standards',
      'Automated feedback pipeline helping developers write cleaner, more reliable queries',
    ],
    thumbnail: '/assets/projects/sql-query-linter.png',
    video: '/assets/projects/sql-query-linter.mp4',
    videoPlaybackRate: 2,
    githubUrl: 'https://github.com/asseesahamed-dev/SQL-Linter-And-Query-Style',
    placeholderNotes: [
      'Editable: Add live demo URL or documentation notes in src/data/portfolio.ts',
    ],
  },
];

export const JOURNEY_NODES: JourneyNode[] = [
  {
    id: 'school',
    period: 'Jan 2006 – May 2023',
    type: 'Education',
    title: 'Higher Secondary — Major in Computer Science',
    organization: 'Kamala Niketan Montessori School (CBSE)',
    location: 'Trichy, Tamil Nadu',
    highlight: 'Percentage: 82%',
    summary:
      'Completed schooling with a Computer Science major, building early fluency in structured programming and analytical problem-solving.',
  },
  {
    id: 'college',
    period: 'Aug 2023 – May 2027',
    type: 'Education',
    title: 'B.E. in Computer Science and Engineering',
    organization: 'J.J College Of Engineering And Technology (Anna University)',
    location: 'Trichy, Tamil Nadu',
    highlight: 'CGPA: 8.33',
    summary:
      'Pursuing undergraduate studies focused on OOP, DBMS, Data Structures, Computer Networks, Machine Learning, and full-stack software engineering.',
  },
  {
    id: 'foundations',
    period: 'Academic Milestones',
    type: 'Certification',
    title: 'Core Programming & AI Certifications',
    organization: 'IIT Bombay, IAFC (Java, Python, C, C++) & Anthropic Claude AI',
    location: 'Continuous Learning',
    summary:
      'Expanded practical expertise across core systems languages and modern AI engineering workflows through structured coursework and hands-on builds.',
  },
  {
    id: 'internship-node',
    period: 'Dec 2026 – Feb 2027',
    type: 'Internship',
    title: 'Web Development Intern',
    organization: 'YugaYatra Retail (OPC) Pvt. Ltd.',
    location: 'Remote',
    highlight: '2-Month Internship',
    summary:
      'Applying Antigravity, AWS, and Supabase in a collaborative remote web development internship project.',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-java-iitb',
    title: 'Java Training (IIT Bombay)',
    category: 'Languages',
    issuer: 'Spoken Tutorial · IIT Bombay',
    issuedDate: '09 Jan 2025',
    verifiedSummary:
      'Completed IIT Bombay Spoken Tutorial Java examination at J.J College of Engineering and Technology (4 Credits, Score: 92.50%).',
    image: '/assets/certificates/java-iit-bombay.jpg',
  },
  {
    id: 'cert-java',
    title: 'Java Programming',
    category: 'Languages',
    issuer: 'IAFC Educational Board',
    issuedDate: '02 Aug 2023',
    verifiedSummary:
      '120-hour IAFC certification in Java programming (Grade: A+), covering OOP, exception handling, collections, and multithreading.',
    image: '/assets/certificates/java-programming.jpg',
  },
  {
    id: 'cert-python-iitb',
    title: 'Python 3.4.3 Training (IIT Bombay)',
    category: 'Languages',
    issuer: 'Spoken Tutorial · IIT Bombay',
    issuedDate: '22 Dec 2023',
    verifiedSummary:
      'Completed IIT Bombay Spoken Tutorial Python 3.4.3 examination at J.J College of Engineering and Technology (4 Credits, Score: 80.00%).',
    image: '/assets/certificates/python-iit-bombay.jpg',
  },
  {
    id: 'cert-python',
    title: 'Python Programming',
    category: 'Languages',
    issuer: 'IAFC Educational Board',
    issuedDate: '02 Aug 2023',
    verifiedSummary:
      '120-hour IAFC certification in Python programming (Grade: A+), covering scripting, data handling, and object-oriented programming.',
    image: '/assets/certificates/python-programming.jpg',
  },
  {
    id: 'cert-c',
    title: 'C Programming',
    category: 'Languages',
    issuer: 'IAFC Educational Board',
    issuedDate: '02 Aug 2023',
    verifiedSummary:
      '120-hour IAFC certification in C programming (Grade: A+), covering efficient coding, algorithms, and structured programming.',
    image: '/assets/certificates/c-programming.jpg',
  },
  {
    id: 'cert-cpp',
    title: 'C++ Programming',
    category: 'Languages',
    issuer: 'IAFC Educational Board',
    issuedDate: '02 Aug 2023',
    verifiedSummary:
      '120-hour IAFC certification in C++ programming (Grade: A+), focused on object-oriented architecture and problem-solving.',
    image: '/assets/certificates/cpp-programming.jpg',
  },
  {
    id: 'cert-claude-101',
    title: 'Claude 101',
    category: 'AI Systems',
    issuer: 'Anthropic',
    issuedDate: '01 May 2026',
    verifiedSummary:
      'Certificate of completion from Anthropic covering Claude AI foundations, practical workflows, and applied AI capabilities.',
    image: '/assets/certificates/claude-101.jpg',
  },
  {
    id: 'cert-claude-code',
    title: 'Claude Code 101',
    category: 'AI Systems',
    issuer: 'Anthropic',
    issuedDate: '02 May 2026',
    verifiedSummary:
      'Certificate of completion from Anthropic covering Claude Code agentic development workflows and AI-assisted software engineering.',
    image: '/assets/certificates/claude-code-101.jpg',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'yugayatra',
    role: 'Web Development Intern',
    company: 'YugaYatra Retail (OPC) Pvt. Ltd.',
    mode: 'Remote',
    period: 'Dec 2026 – Feb 2027',
    durationLabel: 'Two months · Starting December 2026',
    stack: ['Antigravity', 'AWS', 'Supabase', 'Web Development'],
    highlights: [
      'Working on Antigravity, AWS, Supabase, and a live web development project as part of the internship.',
    ],
    editablePrompts: [
      'Editable Slot: Add specific web application modules built and deployed during the internship.',
      'Editable Slot: Add verified AWS / Supabase integration deliverables once completed.',
    ],
  },
];
