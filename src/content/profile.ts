export const PROFILE = {
  name: 'Awais Iqbal',
  title: 'Agentic AI Developer',
  location: 'Lahore, Pakistan',
  positioning:
    'I build practical AI systems and working products, from intelligent workflows to measurable outcomes.',
  email: 'hafizawaisiqbal40@gmail.com',
  github: 'https://github.com/awaisiqbal-dev',
  githubSecondary: 'https://github.com/Awaisiqbal-Code',
  linkedin: 'https://www.linkedin.com/in/awais-iqbal-8529023b0',
  resume: 'Awais-Iqbal-Resume.pdf', // ATS-friendly, single column; public copy has no phone number
  resumeDocx: 'Awais-Iqbal-Resume.docx', // same content as Word, for job portals that prefer .docx
  summary:
    'Agentic AI developer who joined an edtech company as an intern and was promoted to Team Lead. Builds practical software: rule-based matching, document workflows, internal tooling and AI-assisted data extraction. The flagship Processing Portal runs a study-abroad consultancy’s day-to-day operations.',
  interests: [
    'AI / ML internships',
    'Generative AI opportunities',
    'Junior AI Developer / AI Engineer roles',
    'Freelance AI and full-stack projects',
  ],
  interestsSource: 'Career interests section of the published CV',
  education: {
    title: 'Matriculation',
    place: 'Ayubia Public School',
    status: 'Current session',
  },
  experience: [
    {
      role: 'Team Lead (promoted from Agentic AI Intern)',
      org: 'Education Technology Company',
      dates: 'Sep 2026 – Dec 2026',
      text: 'Joined for a three-month Agentic AI internship and was promoted to Team Lead for the quality of delivered work. Worked on the Processing Portal and Match Maker, the CSR Chat Audit System and ATMS, and now on Processing Portal 2.0.',
      projects: ['processing-portal-match-maker', 'csr', 'atms'],
    },
  ],
  experienceSource: 'Stated by the owner',
  training: [
    { title: 'Agentic AI', issuer: 'Bano Qabil Pakistan', status: 'In progress' },
    { title: 'Exploring Internet of Things with Cisco Packet Tracer', issuer: 'Cisco Networking Academy', status: 'Jun 2026', img: 'iot-cisco' },
    { title: 'Creating Compelling Reports', issuer: 'Cisco Networking Academy', status: 'Jun 2026', img: 'compelling-reports' },
    { title: 'Digital Safety and Security Awareness', issuer: 'Cisco Networking Academy', status: 'Jun 2026', img: 'digital-safety' },
    { title: 'Introduction to Cybersecurity', issuer: 'Cisco Networking Academy', status: 'May 2026', img: 'cybersecurity' },
    { title: 'Network Technician Career Path Exam', issuer: 'Cisco Networking Academy', status: 'May 2026', img: 'network-technician-1' },
    { title: 'Create Digital Content, Communicate and Collaborate Online', issuer: 'Cisco Networking Academy', status: 'May 2026', img: 'digital-content' },
    { title: 'Social Media Marketing (1-month course)', issuer: 'NextGen Digital University', status: 'Nov 2025', img: 'social-media-marketing' },
    { title: 'Python Essentials 2', issuer: 'Cisco Networking Academy and Python Institute', status: 'Oct 2025', img: 'python-essentials-2' },
    { title: 'Python Essentials 1', issuer: 'Cisco Networking Academy and Python Institute', status: 'Oct 2025', img: 'python-essentials-1' },
  ] as Array<{ title: string; issuer: string; status: string; img?: string }>,
  recognition: [
    { title: 'NFTE World Series of Innovation 2026', status: 'Entry submitted', note: 'Processing Portal with Match Maker' },
    { title: 'TekSeries Annual Maker Prize 2026', status: 'Application submitted', note: '' },
    { title: 'National Idea Bank V (ASPIRE Pakistan)', status: 'Applying', note: '' },
  ],
};

/** Skills grouped by where they are evidenced in inspected source code. */
export const SKILLS: Array<{ group: string; items: string[]; evidence: string }> = [
  {
    group: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'PHP 8', 'C# / .NET', 'Dart', 'SQL'],
    evidence: 'Readersh, CSR, Resume Analyzer (Python) · ClarityTrack (TypeScript) · Processing Portal (PHP) · ATMS (C#, Dart)',
  },
  {
    group: 'Back end & data',
    items: ['FastAPI', 'SQLAlchemy', 'ASP.NET Core', 'EF Core', 'PostgreSQL', 'SQLite', 'MongoDB', 'SignalR'],
    evidence: 'ReaderSH, CSR, ATMS, Processing Portal; MongoDB per the Dubai Real Estate CV entry',
  },
  {
    group: 'Front end & apps',
    items: ['React', 'Next.js', 'Flutter', 'Chrome extensions', 'Server-rendered PHP', 'PWA'],
    evidence: 'ClarityTrack (Next.js, PWA) · ATMS (Flutter) · CSR (extension) · Processing Portal (PHP templates)',
  },
  {
    group: 'AI & data processing',
    items: ['LLM extraction (Gemini / OpenAI)', 'LLM provider adapters', 'Rule engines', 'OCR pipelines', 'TF-IDF + scikit-learn', 'NLP preprocessing'],
    evidence: 'ReaderSH ai_extract.py with regex fallback · CSR ai_providers.py (Gemini test, Claude production) · Match Maker · Resume Analyzer',
  },
  {
    group: 'Delivery',
    items: ['Docker', 'Railway', 'Vercel', 'Migrations with backups', 'Automated tests'],
    evidence: 'Dockerfiles and railway configs in four repos · CSR test suites · Processing Portal migration runner',
  },
];

export const SKILLS_LEARNING =
  'Also on the CV: RAG, Hugging Face, embeddings, vector databases and agentic AI (current training). These are not yet visible in a public project, so they are listed as areas of study rather than shipped work.';
