// ════════════════════════════════════════════════
//  DP_OS v4.2 — CENTRALIZED DATA & VECTOR ICONS
//  Single source of truth for OS, Finder, Terminal, Resume & Spotlight
// ════════════════════════════════════════════════

var PORTFOLIO_DATA = {
  profile: {
    name: 'Diwaker Pandey',
    shortName: 'DP',
    role: 'Full Stack & AI Engineer',
    yearLabel: "Final Year CSE '27",
    headline: "Hi, I'm Diwaker Pandey.",
    heroSub: "Building AI-powered SaaS products, FinTech platforms, and interactive OS web experiences.",
    university: 'Lovely Professional University (LPU)',
    degree: 'B.Tech Computer Science & Engineering (2023–2027)',
    cgpa: '7.24',
    location: 'Sasaram, Bihar · Studying at LPU, Punjab',
    status: 'Available · Open to Work',
    email: 'diwakerp050@gmail.com',
    phone: '+91 7870871950',
    phoneHref: 'tel:+917870871950',
    whatsapp: 'https://wa.me/917870871950',
    github: 'https://github.com/DiwakerPandey21',
    githubUser: 'DiwakerPandey21',
    linkedin: 'https://linkedin.com/in/diwaker-pandey1221',
    linkedinHandle: 'diwaker-pandey1221',
    instagram: 'https://instagram.com/diwaker_pandey21',
    instagramHandle: '@diwaker_pandey21',
    motto: 'I turn chai into commits.',
    osVersion: 'DP_OS v4.2',
    dsaSolved: '200+',
    certCount: '10+',
    education: [
      { period: '2023–2027', school: 'Lovely Professional University', detail: 'B.Tech CSE · CGPA 7.24' },
      { period: 'Intermediate', school: 'D.A.V Public School', detail: '82%' },
      { period: 'Matriculation', school: 'KV Cooch Behar', detail: '80.6%' }
    ],
    experience: [
      {
        title: 'Graphic Designer & Coordinator',
        org: 'VentureSpace · LPU',
        period: 'Jan–Sep 2025',
        summary: 'Co-organized CHAKRAVYUH CTF and TRINETRA 20-Hour Hackathon; led event visual systems and coordination.'
      }
    ]
  },

  projects: [
    {
      id: 'deceptra-ai',
      name: 'Deceptra-AI',
      tagline: 'Multimodal Deepfake & Fraud Detection Platform',
      category: 'ai',
      featured: true,
      status: 'Live',
      statusKind: 'live',
      year: '2026',
      code: 'AI-SEC',
      grad: 'linear-gradient(135deg, rgba(255,149,0,.28), rgba(255,69,58,.18))',
      accent: '#FF9500',
      summary: 'End-to-end verification workspace detecting AI-manipulated media, synthetic artifacts, and impersonation fraud signals across modalities.',
      problem: 'Synthetic audio, video, and document spoofing make manual identity and media verification slow and error-prone for teams.',
      architecture: [
        'TypeScript full-stack web app deployed on Vercel with modular verification pipelines.',
        'Multimodal scoring dashboard breaking down manipulation confidence and signal anomalies.',
        'Clean workflow UX designed for rapid triage and evidence review.'
      ],
      stack: ['TypeScript', 'Next.js', 'AI Forensics', 'Tailwind CSS', 'Vercel'],
      github: 'https://github.com/DiwakerPandey21/Deceptra-AI',
      live: 'https://deceptra-ai.vercel.app'
    },
    {
      id: 'aqarflow',
      name: 'AqarFlow',
      tagline: 'Real Estate Management & Property Operations Platform',
      category: 'fullstack',
      featured: true,
      status: 'Live',
      statusKind: 'live',
      year: '2026',
      code: 'PROP-OPS',
      grad: 'linear-gradient(135deg, rgba(0,209,255,.26), rgba(94,92,230,.24))',
      accent: '#00D1FF',
      summary: 'Structured SaaS operations hub streamlining property portfolios, tenant lifecycles, maintenance workflows, and operational metrics.',
      problem: 'Property operators juggle fragmented spreadsheets, lease renewals, and maintenance queues across disconnected tools.',
      architecture: [
        'Strictly typed TypeScript frontend and operational state architecture.',
        'Unified dashboard views for units, occupancy KPIs, and day-to-day workflows.',
        'Responsive client portal deployed continuously on Vercel.'
      ],
      stack: ['TypeScript', 'Next.js', 'SaaS Architecture', 'Tailwind CSS', 'Vercel'],
      github: 'https://github.com/DiwakerPandey21/AqarFlow',
      live: 'https://aqar-flow-topaz.vercel.app'
    },
    {
      id: 'civicpulse',
      name: 'CivicPulse 2.0',
      tagline: 'Smart City AI Triage & Geo-Civic Portal',
      category: 'fullstack',
      featured: true,
      status: 'Live',
      statusKind: 'live',
      year: '2026',
      code: 'CIVIC-AI',
      grad: 'linear-gradient(135deg, rgba(50,215,75,.25), rgba(0,209,255,.18))',
      accent: '#32D74B',
      summary: 'Smart city civic portal featuring Gemini AI issue triage, interactive react-leaflet mapping, and Razorpay FinTech flows aligned with Swachh Bharat Mission.',
      problem: 'Municipal complaints stall when reports lack severity classification, exact geo-pins, and transparent resolution tracking.',
      architecture: [
        'Gemini AI auto-categorizes civic complaints and flags priority hotspots.',
        'Interactive react-leaflet spatial map clustering live municipal issues.',
        'MERN backend with Express REST APIs and Razorpay payment integration.'
      ],
      stack: ['React.js', 'Node.js', 'MongoDB', 'Gemini AI', 'Razorpay', 'Leaflet'],
      github: 'https://github.com/DiwakerPandey21/Civicpulse',
      live: 'https://civicpulse-silk.vercel.app'
    },
    {
      id: 'suppsync',
      name: 'SuppSync',
      tagline: 'AI-Powered PWA Supplement & Habit Tracker',
      category: 'ai',
      featured: true,
      status: 'Live',
      statusKind: 'live',
      year: '2026',
      code: 'HEALTH-PWA',
      grad: 'linear-gradient(135deg, rgba(191,90,242,.26), rgba(255,149,0,.18))',
      accent: '#BF5AF2',
      summary: 'Installable PWA combining daily supplement scheduling, a Gemini AI coach, XP streak gamification, and a GitHub-style adherence heatmap.',
      problem: 'Fitness and nutrition supplement routines break down without contextual reminders, visual streak feedback, and dosage clarity.',
      architecture: [
        'Next.js 15 App Router + TypeScript client with persistent Supabase Postgres storage.',
        'Gemini AI coaching endpoint answering stack timing and interaction questions.',
        'Contribution-style streak heatmap & XP reward progression.'
      ],
      stack: ['Next.js 15', 'TypeScript', 'Supabase', 'Gemini AI', 'PWA'],
      github: 'https://github.com/DiwakerPandey21/Suppsync',
      live: 'https://suppsync.vercel.app'
    },
    {
      id: 'infrapulse3d',
      name: 'InfraPulse3D',
      tagline: 'AI Startup Margin & 15x Traffic Stress Simulator',
      category: 'tools',
      featured: true,
      status: 'Simulation',
      statusKind: 'hack',
      year: '2026',
      code: 'FINOPS-3D',
      grad: 'linear-gradient(135deg, rgba(255,214,10,.25), rgba(255,149,0,.22))',
      accent: '#FFD60A',
      summary: 'Interactive visual simulator modeling what happens to AI unit margins and server bottlenecks when traffic surges 15x overnight.',
      problem: 'Founders often misjudge inference token costs, queue saturation, and failure cascades under rapid traffic spikes.',
      architecture: [
        'Real-time interactive topology visualizer highlighting overwhelmed nodes under spike load.',
        'Parametric margin calculator linking RPM, token usage, and infrastructure unit cost.',
        'Zero-dependency browser experience engineered for instant scenario exploration.'
      ],
      stack: ['HTML5', 'JavaScript', '3D Visualization', 'Unit Economics'],
      github: 'https://github.com/DiwakerPandey21/InfraPulse3D',
      live: ''
    },
    {
      id: 'promptray',
      name: 'Promptray',
      tagline: 'Chrome Extension for Fast AI Prompt Workflows',
      category: 'tools',
      featured: false,
      status: 'Extension',
      statusKind: 'hack',
      year: '2026',
      code: 'EXT-01',
      grad: 'linear-gradient(135deg, rgba(10,132,255,.26), rgba(0,209,255,.18))',
      accent: '#0A84FF',
      summary: 'TypeScript Chrome extension providing a unified tray to save, organize, and inject reusable AI prompts across web interfaces.',
      problem: 'Power users lose reusable prompts across chat tabs and notes instead of having one-keystroke access inside the browser.',
      architecture: [
        'TypeScript extension architecture built for Chromium Manifest V3.',
        'Fast popup/tray workflow with reusable prompt templates and instant clipboard/DOM actions.'
      ],
      stack: ['TypeScript', 'Chrome Extension', 'Manifest V3', 'UI Tray'],
      github: 'https://github.com/DiwakerPandey21/Promptray',
      live: ''
    },
    {
      id: 'greenthumb',
      name: 'GreenThumb Network',
      tagline: '4★ Community & Genkit AI Platform for Gardeners',
      category: 'fullstack',
      featured: false,
      status: 'Active · 4★',
      statusKind: 'live',
      year: '2025',
      code: 'ECO-SOC',
      grad: 'linear-gradient(135deg, rgba(50,215,75,.28), rgba(48,185,160,.2))',
      accent: '#32D74B',
      summary: 'Social ecosystem for growers to share plant journals, access Google Genkit AI care assistance, and manage multi-role moderation.',
      problem: 'Urban gardeners struggle with scattered plant care guides and isolated advice channels.',
      architecture: [
        'Next.js + TypeScript web application backed by Firebase Auth and Firestore.',
        'Google Genkit AI flows assisting with plant diagnostics and care recommendations.',
        'Multi-role admin tools moderating community posts and guides.'
      ],
      stack: ['Next.js', 'TypeScript', 'Firebase', 'Tailwind CSS', 'Genkit AI'],
      github: 'https://github.com/DiwakerPandey21/GreenThumb',
      live: 'https://greenthumbtoall.netlify.app/'
    },
    {
      id: 'citizen-sentinel',
      name: 'Citizen Sentinel Network',
      tagline: 'Verified Hyperlocal News & Field Reporting',
      category: 'fullstack',
      featured: false,
      status: 'Prototype',
      statusKind: 'hack',
      year: '2026',
      code: 'CIVIC-NEWS',
      grad: 'linear-gradient(135deg, rgba(255,69,58,.24), rgba(255,149,0,.2))',
      accent: '#FF6B35',
      summary: 'Truth-checked hyperlocal citizen journalism platform built to verify and surface direct field updates reliably.',
      problem: 'Local incidents often suffer from misinformation or delayed regional reporting.',
      architecture: [
        'JavaScript web client designed around locality tagging and trust verification cues.',
        'Structured feed prioritizing verified citizen reports by area.'
      ],
      stack: ['JavaScript', 'Verification Workflows', 'Hyperlocal UI'],
      github: 'https://github.com/DiwakerPandey21/citizen-sentinel-network',
      live: ''
    },
    {
      id: 'dropout-predictor',
      name: 'Student Dropout Predictor (SIH 2025)',
      tagline: 'AI Student Retention Risk & Counseling Platform',
      category: 'ai',
      featured: false,
      status: 'SIH 2025',
      statusKind: 'hack',
      year: '2025',
      code: 'ML-EDU',
      grad: 'linear-gradient(135deg, rgba(0,209,255,.24), rgba(50,215,75,.18))',
      accent: '#00D1FF',
      summary: 'Machine-learning dropout risk identification paired with counselor intervention workflows and real-time cohort telemetry.',
      problem: 'Educators catch early warning dropout signals too late when attendance and grade metrics sit in silos.',
      architecture: [
        'Scikit-learn risk classifier trained on student engagement indicators.',
        'MERN dashboard flagging early intervention cohorts for faculty counselors.'
      ],
      stack: ['MERN', 'Python', 'Scikit-learn', 'REST APIs'],
      github: 'https://github.com/DiwakerPandey21/SIH2025',
      live: ''
    },
    {
      id: 'fertilizer-planner',
      name: 'Smart Fertilizer Planner',
      tagline: 'National-Level AI AgriTech Crop Advisory',
      category: 'ai',
      featured: false,
      status: 'SIH 2025',
      statusKind: 'hack',
      year: '2025',
      code: 'AGRI-AI',
      grad: 'linear-gradient(135deg, rgba(50,215,75,.25), rgba(255,214,10,.16))',
      accent: '#32D74B',
      summary: 'AI crop & soil advisory recommending balanced fertilizer plans combined with live weather signals for rural farmers.',
      problem: 'Over- or under-application of nutrients lowers yields and increases cost for small-scale farms.',
      architecture: [
        'ML nutrient advisory model integrated with weather forecast APIs.',
        'React frontend connected to PHP/MySQL backend records.'
      ],
      stack: ['React.js', 'PHP', 'MySQL', 'Python/ML', 'Weather API'],
      github: 'https://github.com/DiwakerPandey21',
      live: ''
    },
    {
      id: 'eventezy',
      name: 'EventEzy',
      tagline: 'Smart QR Attendance System Deployed at LPU',
      category: 'fullstack',
      featured: false,
      status: 'Deployed',
      statusKind: 'live',
      year: '2025',
      code: 'LPU-QR',
      grad: 'linear-gradient(135deg, rgba(255,149,0,.22), rgba(94,92,230,.22))',
      accent: '#FF9500',
      summary: 'Full-stack QR attendance system built for LPU student clubs, replacing slow Google Forms & manual spreadsheets at scale.',
      problem: 'High-turnout campus events suffer from slow Google Form queues and duplicate attendance records.',
      architecture: [
        'Instant dynamic QR check-in validation with MongoDB deduplication.',
        'Organizer export & real-time headcount monitor built with Node.js.'
      ],
      stack: ['JavaScript', 'Node.js', 'MongoDB', 'QR Verification'],
      github: 'https://github.com/DiwakerPandey21/EventEzy',
      live: ''
    }
  ],

  skills: {
    categories: [
      { title: 'Languages', tags: ['TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'PHP'] },
      { title: 'Frontend', tags: ['React.js', 'Next.js 15', 'Tailwind CSS', 'HTML5', 'CSS3', 'Canvas'] },
      { title: 'Backend & AI', tags: ['Node.js', 'Express.js', 'Gemini AI', 'Google Genkit', 'REST APIs', 'JWT'] },
      { title: 'Databases & Cloud', tags: ['MongoDB', 'Supabase', 'Firebase', 'MySQL', 'Vercel', 'Netlify'] }
    ],
    proficiency: [
      { name: 'JavaScript', pct: 88, tone: 'gold' },
      { name: 'React / Next.js', pct: 84, tone: 'gold' },
      { name: 'TypeScript', pct: 76, tone: 'gold' },
      { name: 'Node.js', pct: 78, tone: 'gold' },
      { name: 'MongoDB / SQL', pct: 75, tone: 'cyan' },
      { name: 'C++ / DSA', pct: 72, tone: 'cyan' },
      { name: 'Python / AI', pct: 70, tone: 'cyan' }
    ]
  },

  certifications: [
    {
      kind: 'course',
      title: 'Interpersonal Communication for Engineering Leaders',
      issuer: 'Rice University · Feb 2026',
      badge: 'Verified',
      url: 'https://www.coursera.org/account/accomplishments/verify/NLKK3PAALWQA'
    },
    {
      kind: 'course',
      title: 'Computational Theory: Language Principle & Finite Automata',
      issuer: 'Skillsoft · Aug 2025',
      badge: 'Verified',
      url: 'https://skillsoft.digitalbadges.skillsoft.com/ce83f476-d021-4e39-848e-1c5144ba4818'
    },
    {
      kind: 'course',
      title: 'Java with OOPs · CipherSchools · 70h · CSW2025-15196',
      issuer: 'CipherSchools · Jun–Jul 2025',
      badge: 'Verified',
      url: 'https://verification.givemycertificate.com/v/d978bbca-bfe7-4dfb-9710-c28bbfa2e904'
    },
    {
      kind: 'course',
      title: 'Computer Communications Specialization',
      issuer: 'University of Colorado · Nov 2024',
      badge: 'Verified',
      url: 'https://www.coursera.org/account/accomplishments/specialization/9Y1IH3YQRBQB'
    },
    {
      kind: 'course',
      title: 'TCP/IP and Advanced Topics',
      issuer: 'University of Colorado · Nov 2024',
      badge: 'Verified',
      url: 'https://www.coursera.org/account/accomplishments/verify/CTEHSOVWMDJM'
    },
    {
      kind: 'course',
      title: 'Introduction to Hardware and Operating Systems',
      issuer: 'IBM · Nov 2024',
      badge: 'Verified',
      url: 'https://www.coursera.org/account/accomplishments/verify/40VXC672J3EH'
    },
    {
      kind: 'course',
      title: 'The Bits and Bytes of Computer Networking',
      issuer: 'Google · Sep 2024',
      badge: 'Verified',
      url: 'https://www.coursera.org/account/accomplishments/verify/1OEOFFSI4RVE'
    },
    {
      kind: 'hackathon',
      title: 'CHAKRAVYUH CTF Organizer · HopingMinds × VentureSpace',
      issuer: 'March 1, 2025',
      badge: 'Certificate of Recognition',
      url: ''
    },
    {
      kind: 'hackathon',
      title: 'TRINETRA 20-Hour Hackathon · VentureSpace × NEXUS',
      issuer: 'Feb 8–9, 2025',
      badge: 'Certificate of Recognition',
      url: ''
    },
    {
      kind: 'hackathon',
      title: 'Code-A-Hunt 24-Hour Hackathon · CodingBlocks LPU',
      issuer: 'Feb–Mar 2024',
      badge: 'Certificate of Participation',
      url: ''
    }
  ],

  achievements: [
    { stat: '11+', title: 'Shipped Projects', desc: 'Deceptra-AI, AqarFlow, CivicPulse, SuppSync & more', tone: 'gold' },
    { stat: '4th', title: 'University Hackathon', desc: 'Secured 4th place among all CSE competing teams', tone: 'gold' },
    { stat: 'SIH', title: 'Smart India 2025', desc: 'National-level AI AgriTech & Dropout ML systems', tone: 'cyan' },
    { stat: '200+', title: 'DSA Problems', desc: 'LeetCode, CodeStudio & HackerRank consistency', tone: 'lime' },
    { stat: '10+', title: 'Verified Certs', desc: 'Google, IBM, Rice, Colorado, Skillsoft, CipherSchools', tone: 'gold' },
    { stat: 'CTF', title: 'CHAKRAVYUH 2025', desc: 'Co-organized 3-day campus cybersecurity CTF', tone: 'purple' },
    { stat: '970+', title: 'LinkedIn Network', desc: '500+ developer & builder connections', tone: 'cyan' },
    { stat: '4★', title: 'GreenThumb Open Source', desc: 'Community-backed Next.js + Genkit project', tone: 'lime' }
  ],

  safariBookmarks: [
    { name: 'Deceptra-AI', sub: 'Deepfake & Fraud AI · Live', url: 'https://deceptra-ai.vercel.app', tone: '#FF9500', code: 'DA' },
    { name: 'AqarFlow', sub: 'Property Ops SaaS · Live', url: 'https://aqar-flow-topaz.vercel.app', tone: '#00D1FF', code: 'AF' },
    { name: 'CivicPulse 2.0', sub: 'Smart City AI · Live', url: 'https://civicpulse-silk.vercel.app', tone: '#32D74B', code: 'CP' },
    { name: 'SuppSync', sub: 'AI Health PWA · Live', url: 'https://suppsync.vercel.app', tone: '#BF5AF2', code: 'SS' },
    { name: 'GreenThumb', sub: 'Gardening + Genkit · Live', url: 'https://greenthumbtoall.netlify.app/', tone: '#30B9A0', code: 'GT' },
    { name: 'GitHub', sub: 'DiwakerPandey21', url: 'https://github.com/DiwakerPandey21', tone: '#8b949e', code: 'GH' },
    { name: 'LinkedIn', sub: 'diwaker-pandey1221', url: 'https://linkedin.com/in/diwaker-pandey1221', tone: '#0A66C2', code: 'IN' },
    { name: 'Email Diwaker', sub: 'diwakerp050@gmail.com', url: 'mailto:diwakerp050@gmail.com', tone: '#FF453A', code: '@' }
  ],

  wallpapers: [
    { id: 'portrait', label: 'Signature Portrait (Halftone)', type: 'base', preview: '' },
    { id: 'aurora', label: 'Deep Indigo Mesh', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop', thumb: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop' },
    { id: 'amber-dark', label: 'Noir Fluid Silk', url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2564&auto=format&fit=crop', thumb: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=400&auto=format&fit=crop' },
    { id: 'prism', label: 'Orbital Prism', url: 'https://images.unsplash.com/photo-1604871000636-074fa5117945?q=80&w=2564&auto=format&fit=crop', thumb: 'https://images.unsplash.com/photo-1604871000636-074fa5117945?q=80&w=400&auto=format&fit=crop' },
    { id: 'cosmos', label: 'Deep Nebula', url: 'https://images.unsplash.com/photo-1538370965046-79c0d6907d47?q=80&w=2564&auto=format&fit=crop', thumb: 'https://images.unsplash.com/photo-1538370965046-79c0d6907d47?q=80&w=400&auto=format&fit=crop' }
  ],

  tracks: [
    { t: 'Tum Hi Ho', a: 'Arijit Singh', f: 'IN', yt: 'Umqb9KENgmk', c: '#E74C3C' },
    { t: 'Excuses', a: 'AP Dhillon', f: 'IN', yt: 'vX2cDW8LUWk', c: '#1ABC9C' },
    { t: 'Sanso Ki Mala Pe', a: 'Nusrat Fateh Ali Khan', f: 'IN', yt: 'eYSaHXXFIBU', c: '#C9A96E' },
    { t: 'Blinding Lights', a: 'The Weeknd', f: 'INTL', yt: '4NRXx6U8ABQ', c: '#9B59B6' },
    { t: 'Shape of You', a: 'Ed Sheeran', f: 'INTL', yt: 'JGwWNGJdvx8', c: '#2980B9' },
    { t: 'Faded', a: 'Alan Walker', f: 'INTL', yt: '60ItHLz5WEA', c: '#16A085' }
  ],

  iReplies: [
    'Thanks for reaching out! Email me: diwakerp050@gmail.com',
    "Appreciate you checking out DP_OS! Let's build something impactful.",
    "Let's connect on WhatsApp: +91 7870871950",
    'Have you tried Deceptra-AI or AqarFlow inside Projects yet?',
    'Check github.com/DiwakerPandey21 for my newest full-stack & AI codebases.',
    'Available for SWE internships, full-stack roles & collaborations!',
    "B.Tech CSE '27 at LPU — open to full-time 2027 & internship opportunities."
  ]
};

// Unified App Registry (Desktop Icons, Dock, Menu Bar, Spotlight, Mission Control, Mobile Pocket OS)
var DP_APPS = [
  { id: 'about',    nm: 'About Me',    desk: true,  dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#FF9500,#FF6B35)', cat: 'profile' },
  { id: 'projects', nm: 'Projects',    desk: true,  dock: true,  mobPin: true,  bg: 'linear-gradient(135deg,#5E5CE6,#9D5CE6)', cat: 'work' },
  { id: 'skills',   nm: 'Skills',      desk: true,  dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#32D74B,#30B9A0)', cat: 'work' },
  { id: 'certs',    nm: 'Certs',       desk: true,  dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#FF9F0A,#FF6B35)', cat: 'profile' },
  { id: 'ach',      nm: 'Wins',        desk: false, dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#FFD60A,#FF9F0A)', cat: 'profile' },
  { id: 'music',    nm: 'Music',       desk: false, dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#FF375F,#FF2D55)', cat: 'apps', sepBefore: true },
  { id: 'term',     nm: 'Terminal',    desk: false, dock: true,  mobPin: true,  bg: 'linear-gradient(135deg,#1a1a22,#2c2c34)', cat: 'apps' },
  { id: 'gallery',  nm: 'Gallery',     desk: true,  dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#00D1FF,#5E5CE6)', cat: 'apps' },
  { id: 'safari',   nm: 'Safari',      desk: false, dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#0A84FF,#32D74B)', cat: 'apps' },
  { id: 'github',   nm: 'GitHub',      desk: true,  dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#161b22,#30363d)', cat: 'work', sepBefore: true },
  { id: 'imsg',     nm: 'Messages',    desk: true,  dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#32D74B,#25D366)', cat: 'connect' },
  { id: 'snake',    nm: 'Snake',       desk: true,  dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#32D74B,#007AFF)', cat: 'apps' },
  { id: 'calc',     nm: 'Calc',        desk: false, dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#636366,#3a3a3c)', cat: 'apps' },
  { id: 'contact',  nm: 'Contact',     desk: false, dock: true,  mobPin: false, bg: 'linear-gradient(135deg,#FF9500,#FF375F)', cat: 'connect' },
  { id: 'resume',   nm: 'Resume',      desk: true,  dock: false, mobPin: true,  bg: 'linear-gradient(135deg,#FF9500,#E67E00)', cat: 'work' },
  { id: 'notepad',  nm: 'Notepad',     desk: false, dock: false, mobPin: false, bg: 'linear-gradient(135deg,#FFD60A,#E6A800)', cat: 'apps' },
  { id: 'wallpaper',nm: 'Wallpaper',   desk: false, dock: false, mobPin: false, bg: 'linear-gradient(135deg,#BF5AF2,#5E5CE6)', cat: 'system' },
  { id: 'sys',      nm: 'System Info', desk: false, dock: false, mobPin: false, bg: 'linear-gradient(135deg,#2c2c34,#484852)', cat: 'system' },
  { id: 'tour',     nm: 'Welcome Tour',desk: false, dock: false, mobPin: false, bg: 'linear-gradient(135deg,#FF9500,#FFB84D)', cat: 'system' }
];

// Clean crisp SVG paths (24x24 viewBox) for unified macOS vector aesthetics
var DP_SVG_PATHS = {
  about: '<circle cx="12" cy="8" r="3.5"/><path d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5"/>',
  projects: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
  skills: '<path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10.5H13z"/>',
  certs: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h3.5"/>',
  ach: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a1.5 1.5 0 0 0-1.5 1.5v1A3.5 3.5 0 0 0 6.5 12M17 6h2.5A1.5 1.5 0 0 1 21 7.5v1A3.5 3.5 0 0 1 17.5 12"/><path d="M12 14v4M8.5 20h7"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  term: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7.5 9.5 3 2.5-3 2.5M12.5 14.5h4"/>',
  gallery: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15.5-5-4.5-6.5 6.5"/>',
  safari: '<circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5"/>',
  github: '<path d="M9 19c-4.5 1.5-4.5-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  imsg: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/>',
  snake: '<rect x="4" y="6" width="16" height="12" rx="4"/><path d="M8.5 10v4M6.5 12h4"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13" r="1"/>',
  calc: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h1.5M14 12h1.5M8.5 16h1.5M14 16h1.5"/>',
  contact: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 5.5L20 7"/>',
  resume: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-10z"/><path d="M14 3.5V9h5M9 13h6M9 16.5h4"/>',
  notepad: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8.5h8M8 12.5h8M8 16.5h5"/>',
  wallpaper: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  sys: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  tour: '<circle cx="12" cy="12" r="9"/><path d="m10 9 5 3-5 3z"/>',
  home: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/>',
  apps: '<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  mc: '<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>',
  sticky: '<path d="M5 4h14v11l-4 5H5z"/><path d="M15 15v5l4-5z"/>'
};

function dpSvg(id, size) {
  var p = DP_SVG_PATHS[id] || DP_SVG_PATHS.projects;
  var sz = size || 22;
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
}

function dpSquircle(id, size, iconSize) {
  var app = DP_APPS.find(function (a) { return a.id === id; });
  var bg = app ? app.bg : 'linear-gradient(135deg,#FF9500,#FF6B35)';
  var s = size || 44;
  var isz = iconSize || Math.round(s * 0.48);
  return '<span class="dp-sq" style="width:' + s + 'px;height:' + s + 'px;background:' + bg + '">' + dpSvg(id, isz) + '</span>';
}
