import aartiDesvariyaPhoto from '../assets/Team Images/Aarti Desvariya.jpeg';
import ankitaChauhanPhoto from '../assets/Team Images/ankita chauhan.jpeg';
import dhanashreeGodkePhoto from '../assets/Team Images/Dhanashree Godke.jpeg';
import ganeshSalkarPhoto from '../assets/Team Images/Ganesh Salkar.jpeg';
import hemaTiwariPhoto from '../assets/Team Images/hema tiwari.jpeg';
import josephShettyPhoto from '../assets/Team Images/Joseph shetty.jpeg';
import mahimaRedkarPhoto from '../assets/Team Images/mahima redkar.jpeg';
import poojaPalPhoto from '../assets/Team Images/pooja pal.jpeg';
import priyaTiwariPhoto from '../assets/Team Images/priya tiwari.jpeg';
import priyankShahPhoto from '../assets/Team Images/Priyank shah.jpeg';
import shonFernandesPhoto from '../assets/Team Images/Shon Fernandes.jpeg';
import vinayPawarPhoto from '../assets/Team Images/Vinay Pawar.jpeg';

export type ServiceId =
  | 'digital-marketing'
  | 'social-media-creative'
  | 'crm-erp-automation'
  | 'software-development'
  | 'ai-cloud'
  | 'media-production';

export type PageRoute =
  | { type: 'home' }
  | { type: 'vertical'; id: string }
  | { type: 'company'; id: 'about' | 'certificates' | 'contact' | 'team' | 'careers' }
  | { type: 'newsroom' }
  | { type: 'demo'; topic?: string }
  | { type: 'admin' };

export interface ServiceGroup {
  id: string;
  label: string;
  tagline: string;
  items: string[];
}

export interface VerticalItem {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  metricValue: string;
  metricLabel: string;
  deliverables: string[];
  heroSummary: string;
  groups: ServiceGroup[];
  stack: string[];
  caseStudy: {
    client: string;
    challenge: string;
    solution: string;
    resultMetric: string;
    resultLabel: string;
  };
}

export interface CapabilityItem {
  id: string;
  vertical: string;
  title: string;
  description: string;
  outcome: string;
}

export interface PlatformModule {
  id: string;
  category: 'Messaging' | 'AI Products';
  title: string;
  summary: string;
  latencyOrSpec: string;
  capabilities: string[];
}

export interface ProcessStep {
  index: string;
  title: string;
  summary: string;
  checkpoint: string;
}

export interface PillarItem {
  index: string;
  title: string;
  description: string;
  featured?: boolean;
}

export interface TeamMember {
  name: string;
  role: string;
  department: 'Management' | 'Development' | 'Creative' | 'Marketing' | 'Digital';
  bio: string;
  initials: string;
  photo?: string;
  focus?: string;
}

export interface InboxScenario {
  id: string;
  label: string;
  customerName: string;
  initials: string;
  channelMeta: string;
  priority: string;
  inboundMessage: string;
  inboundTime: string;
  failoverBanner: string;
  draftReply: string;
  draftTime: string;
  systemNote: string;
  steps: { label: string; detail: string }[];
  actionLabel: string;
  sentConfirmation: string;
}

export interface JobRole {
  id: string;
  title: string;
  department: 'Engineering' | 'Design' | 'Growth';
  location: string;
  type: string;
  summary: string;
  requirements: string[];
}

export interface NewsArticle {
  id: string;
  category: 'Product' | 'AI Suite' | 'Company';
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  body: string[];
}

export const HERO_STUDIO_IMAGE = '/src/assets/images/acticos_hero_studio_1796113749351.jpg';

export const VERTICALS: VerticalItem[] = [
  {
    id: 'digital-marketing',
    index: '01',
    title: 'Digital Marketing & Growth',
    shortTitle: 'Digital Marketing',
    tagline: 'Turn online reach into measurable leads and sales.',
    description:
      'Search visibility, paid campaigns, and lifecycle marketing run as one growth engine measured against qualified pipeline.',
    heroSummary:
      'We connect SEO, paid media, conversion optimisation, and lifecycle messaging into a single reporting loop, so every channel is judged on pipeline and revenue instead of vanity reach.',
    image: '/src/assets/images/vertical_marketing_media_1796113751078.jpg',
    imageAlt: 'Performance marketing studio with campaign dashboards and production lighting',
    ctaLabel: 'Discuss Digital Marketing',
    metricValue: '3.4x',
    metricLabel: 'Average organic engagement growth within 90 days',
    deliverables: [
      'Search Engine Optimisation',
      'Search Engine Marketing',
      'Google & Meta Ads',
      'Lead Generation Campaigns',
      'Marketing Analytics',
    ],
    groups: [
      {
        id: 'search-visibility',
        label: 'Search & Visibility',
        tagline: 'Be found by the buyers already searching.',
        items: [
          'Search Engine Optimisation (SEO)',
          'Search Engine Marketing (SEM)',
          'Google Ads Management',
          'YouTube & LinkedIn Advertising',
          'Online Reputation Management',
        ],
      },
      {
        id: 'campaigns-conversion',
        label: 'Campaigns & Conversion',
        tagline: 'Paid media tuned to cost per qualified lead.',
        items: [
          'Meta Ads (Facebook & Instagram)',
          'Performance Marketing',
          'Lead Generation Campaigns',
          'Conversion Rate Optimisation',
          'Landing Page Optimisation',
        ],
      },
      {
        id: 'customer-engagement',
        label: 'Customer Engagement',
        tagline: 'Lifecycle messaging that keeps revenue warm.',
        items: [
          'Influencer & Affiliate Marketing',
          'Email Marketing',
          'WhatsApp & SMS Marketing',
          'Marketing Strategy & Consulting',
          'Marketing Analytics & Reporting',
        ],
      },
    ],
    stack: [
      'GA4 & Server-Side Tracking',
      'Meta & Google Ads',
      'Ahrefs & Search Console',
      'WhatsApp & Email Lifecycle',
      'Looker Studio Reporting',
    ],
    caseStudy: {
      client: 'Kinetix B2B Logistics',
      challenge:
        'Over-reliance on cold outbound with slow lead follow-up and weak brand recall among enterprise supply-chain buyers.',
      solution:
        'Launched an integrated LinkedIn and search funnel wired into automated WhatsApp qualification and calendar booking.',
      resultMetric: '+142%',
      resultLabel: 'Growth in qualified enterprise pipeline across six months',
    },
  },
  {
    id: 'social-media-creative',
    index: '02',
    title: 'Social Media Management & Creative Studio',
    shortTitle: 'Social & Creative',
    tagline: 'Build brand identity through engaging content and design.',
    description:
      'Editorial social management, content production, and brand design that make the business unmistakable in the feed.',
    heroSummary:
      'A full in-house studio for social channels, short-form video, photography, and brand systems — planned on a calendar, produced to a standard, and measured on engagement quality rather than posting volume.',
    image: '/images/digital-marketing.jpg',
    imageAlt: 'Social media analytics dashboard with connected platform icons and content planning',
    ctaLabel: 'Discuss Social & Creative',
    metricValue: '68%',
    metricLabel: 'Average campaign read rate across email and WhatsApp',
    deliverables: [
      'Social Media Management',
      'Content Creation',
      'Graphic Design',
      'Branding & PR',
      'Motion Graphics',
    ],
    groups: [
      {
        id: 'social-management',
        label: 'Social Media Management',
        tagline: 'Channel strategy, calendars, and daily community care.',
        items: [
          'Instagram Management',
          'Facebook Management',
          'LinkedIn Management',
          'YouTube Channel Management',
          'X (Twitter) Management',
          'Pinterest Management',
          'Social Media Calendar',
          'Community Management',
          'Account Growth & Engagement',
        ],
      },
      {
        id: 'content-creation',
        label: 'Content Creation',
        tagline: 'Reels, films, photography, and motion built for the feed.',
        items: [
          'Reels & Shorts Creation',
          'Corporate Videos',
          'Promotional Videos',
          'Product Photography',
          'Event Photography',
          'Video Editing',
          'Motion Graphics',
          'Animation',
          'Podcast Production',
          'Script & Caption Writing',
        ],
      },
      {
        id: 'graphic-design',
        label: 'Graphic Design',
        tagline: 'One visual system across print, pack, and screen.',
        items: [
          'Logo Design',
          'Brand Identity',
          'Social Media Creatives',
          'Brochure & Catalogue Design',
          'Corporate Presentations',
          'Visiting Cards',
          'Packaging Design',
          'Advertisement Creatives',
        ],
      },
      {
        id: 'branding-pr',
        label: 'Branding & PR',
        tagline: 'Positioning and press that build recognition.',
        items: [
          'Corporate Branding',
          'Brand Positioning',
          'Personal Branding',
          'Influencer Collaboration',
          'Digital PR',
          'Press Releases',
          'Media Outreach',
        ],
      },
    ],
    stack: [
      'Editorial Calendars',
      'Reels & Short-Form Video',
      'Adobe Creative Suite',
      'Brand Guidelines',
      'Community Management',
    ],
    caseStudy: {
      client: 'Vastra Collective',
      challenge:
        'High mobile cart abandonment from cluttered product pages and inconsistent campaign visuals across social channels.',
      solution:
        'Redesigned the mobile UX system and launched a unified seasonal motion and content language across channels.',
      resultMetric: '2.8x',
      resultLabel: 'Lift in mobile checkout completion rate post-redesign',
    },
  },
  {
    id: 'crm-erp-automation',
    index: '03',
    title: 'CRM, ERP & Business Automation',
    shortTitle: 'CRM & Automation',
    tagline: 'Streamline sales and operations with custom management software.',
    description:
      'Custom CRM, ERP, and workflow automation that replaces spreadsheets with one accountable system of record.',
    heroSummary:
      'We map how sales, operations, and finance actually work, then build the CRM and ERP layer around it — with WhatsApp, payments, approvals, and MIS reporting wired in from day one.',
    image: '/images/crm.jpg',
    imageAlt: 'CRM and ERP dashboard with sales, operations, payments, and MIS reporting modules',
    ctaLabel: 'Discuss CRM & Automation',
    metricValue: '41%',
    metricLabel: 'Faster order-to-delivery cycle after CRM rollout',
    deliverables: [
      'Sales & Lead CRM',
      'ERP Modules',
      'HRMS & Payroll',
      'Workflow Automation',
      'MIS Dashboards',
    ],
    groups: [
      {
        id: 'crm-development',
        label: 'CRM Development',
        tagline: 'Purpose-built CRMs for the way each industry sells.',
        items: [
          'Sales CRM',
          'Lead Management CRM',
          'Donor Management CRM',
          'Customer Relationship Management',
          'Telecalling CRM',
          'Real Estate CRM',
          'Education CRM',
          'NGO Management CRM',
          'Sports Management CRM',
          'Service Management CRM',
        ],
      },
      {
        id: 'crm-features',
        label: 'CRM Features & Modules',
        tagline: 'The operational plumbing that makes a CRM stick.',
        items: [
          'Lead Capture & Distribution',
          'Lead Tracking',
          'Follow-up Management',
          'Auto-Reply Integration',
          'WhatsApp Integration',
          'Email & SMS Integration',
          'Payment Gateway Integration',
          'Call Recording & Monitoring',
          'Sales Pipeline Management',
          'Customer Database Management',
          'MIS & Reporting Dashboard',
          'Role-Based Access Control',
        ],
      },
      {
        id: 'erp-solutions',
        label: 'ERP Solutions',
        tagline: 'Finance, people, stock, and projects in one ledger.',
        items: [
          'HRMS & Employee Management',
          'Payroll Management',
          'Attendance Management',
          'Inventory Management',
          'Accounts & Finance Management',
          'Purchase & Vendor Management',
          'Project Management',
          'Operations Management',
          'Asset Management',
        ],
      },
      {
        id: 'business-automation',
        label: 'Business Automation',
        tagline: 'Remove manual handoffs without losing control.',
        items: [
          'Workflow Automation',
          'Automated Notifications',
          'WhatsApp Automation',
          'Email Automation',
          'Lead Assignment Automation',
          'Reporting Automation',
          'API & Third-Party Integrations',
        ],
      },
    ],
    stack: [
      'Custom CRM Architecture',
      'ERP Modules',
      'WhatsApp Business API',
      'Payment Gateways',
      'MIS Dashboards',
    ],
    caseStudy: {
      client: 'Northline Distribution',
      challenge:
        'Orders, stock, and collections tracked across spreadsheets, causing delayed dispatch and unreliable monthly reporting.',
      solution:
        'Built a connected CRM and ERP with automated lead assignment, inventory sync, and a single MIS dashboard for leadership.',
      resultMetric: '41%',
      resultLabel: 'Faster order-to-delivery cycle within the first quarter',
    },
  },
  {
    id: 'software-development',
    index: '04',
    title: 'Software, Website & Application Development',
    shortTitle: 'Software & Apps',
    tagline: 'Build and maintain scalable websites, apps, and custom platforms.',
    description:
      'Websites, mobile apps, e-commerce, and enterprise software engineered for production load and long-term maintenance.',
    heroSummary:
      'From corporate sites and storefronts to multi-tenant SaaS platforms, we own the architecture, ship the build, and stay accountable for performance, security, and uptime after launch.',
    image: '/images/software-development.jpg',
    imageAlt: 'Web and mobile app development workspace with code, design, and cloud deployment',
    ctaLabel: 'Discuss Software Development',
    metricValue: 'Sub-1.2s',
    metricLabel: 'Storefront First Contentful Paint across production builds',
    deliverables: [
      'Website Development',
      'Mobile Applications',
      'Custom Software',
      'E-commerce Platforms',
      'Maintenance & Support',
    ],
    groups: [
      {
        id: 'website-development',
        label: 'Website Development',
        tagline: 'Fast, structured websites built to be maintained.',
        items: [
          'Corporate Website',
          'E-commerce Website',
          'Business Website',
          'NGO Website',
          'Educational Website',
          'Sports Website',
          'Portfolio Website',
          'Landing Page Development',
          'Website Redesign',
          'Website Maintenance',
        ],
      },
      {
        id: 'mobile-development',
        label: 'Mobile Application Development',
        tagline: 'Native-quality iOS and Android products.',
        items: [
          'Android Applications',
          'iOS Applications',
          'Hybrid Applications',
          'Customer Applications',
          'Employee Applications',
          'Beneficiary Applications',
          'E-commerce Applications',
          'On-Demand Service Applications',
          'Sports Applications',
        ],
      },
      {
        id: 'custom-software',
        label: 'Custom Software Development',
        tagline: 'Software for workflows off-the-shelf tools cannot hold.',
        items: [
          'Business Management Software',
          'Desktop Applications',
          'Enterprise Software',
          'Custom Web Applications',
          'SaaS Product Development',
          'Cloud-Based Applications',
          'Database Management Systems',
          'API Development',
        ],
      },
      {
        id: 'ecommerce-development',
        label: 'E-commerce Development',
        tagline: 'Catalogues, checkout, and logistics in one flow.',
        items: [
          'Online Shopping Platforms',
          'B2B Portals',
          'B2C Platforms',
          'Payment Gateway Integration',
          'Inventory Integration',
          'Order Management Systems',
          'Vendor Management Systems',
        ],
      },
      {
        id: 'maintenance-support',
        label: 'Maintenance & Support',
        tagline: 'Monitoring, fixes, and SLA-backed uptime.',
        items: [
          'Software Maintenance',
          'Website Maintenance',
          'Bug Fixing',
          'Server Management',
          'Database Management',
          'Technical Support',
        ],
      },
    ],
    stack: [
      'TypeScript',
      'React & Next.js',
      'React Native',
      'Node.js',
      'PostgreSQL & Cloud',
    ],
    caseStudy: {
      client: 'Meridian Retail India',
      challenge:
        'Disconnected storefront checkout and manual WhatsApp order updates caused high support volume and delayed confirmations.',
      solution:
        'Built a custom headless storefront integrated with unified messaging and automated courier notifications.',
      resultMetric: '+34%',
      resultLabel: 'Increase in repeat checkout conversion within 90 days',
    },
  },
  {
    id: 'ai-cloud',
    index: '05',
    title: 'AI, Cloud & Emerging Technologies',
    shortTitle: 'AI & Cloud',
    tagline: 'Future-proof operations with AI tools and secure cloud infrastructure.',
    description:
      'Applied AI, cloud engineering, and security hardening that make automation dependable rather than experimental.',
    heroSummary:
      'We deploy AI where it measurably removes work — support, voice, document intelligence — and run it on cloud infrastructure that is monitored, backed up, and secured.',
    image: '/images/ai.jpg',
    imageAlt: 'AI and cloud computing infrastructure with machine learning and security modules',
    ctaLabel: 'Discuss AI & Cloud',
    metricValue: '99.95%',
    metricLabel: 'Managed cloud uptime across production deployments',
    deliverables: [
      'AI Chatbots & Voice Agents',
      'AI Business Automation',
      'AWS Cloud Solutions',
      'Cloud Migration',
      'Cybersecurity',
    ],
    groups: [
      {
        id: 'artificial-intelligence',
        label: 'Artificial Intelligence',
        tagline: 'AI that removes real work from real teams.',
        items: [
          'AI Chatbot Development',
          'Customer Support Chatbots',
          'AI Voice Agents',
          'AI-Powered CRM',
          'AI Content Generation Solutions',
          'AI Business Automation',
          'AI Data Analysis',
        ],
      },
      {
        id: 'cloud-infrastructure',
        label: 'Cloud & Infrastructure',
        tagline: 'Managed hosting built for uptime and recovery.',
        items: [
          'AWS Cloud Solutions',
          'Cloud Hosting',
          'Server Setup & Management',
          'Cloud Migration',
          'Database Hosting',
          'Backup & Recovery',
        ],
      },
      {
        id: 'cybersecurity',
        label: 'Cybersecurity',
        tagline: 'Protect the product, the data, and the access layer.',
        items: [
          'Website Security',
          'Application Security',
          'Data Protection',
          'Security Audits',
          'Access Control',
          'Server Security',
        ],
      },
    ],
    stack: [
      'AWS & Cloud Hosting',
      'LLM Integration',
      'AI Voice & Chat',
      'Security Audits',
      'Backup & Recovery',
    ],
    caseStudy: {
      client: 'FinEdge Financial Services',
      challenge:
        'Rising support volume and an ageing hosting setup created reliability risk during peak transaction hours.',
      solution:
        'Deployed a grounded support assistant on a hardened, monitored cloud environment with tested backup and recovery.',
      resultMetric: '99.95%',
      resultLabel: 'Measured uptime across managed production workloads',
    },
  },
  {
    id: 'media-production',
    index: '06',
    title: 'Media Production & Digital Broadcasting',
    shortTitle: 'Media Production',
    tagline: 'Tell brand stories through video production and live digital media.',
    description:
      'Film, video, and live broadcast production for corporate communication, sport, and digital-first audiences.',
    heroSummary:
      'From script and shoot to multi-camera live streaming and post-production, we produce broadcast-grade media that keeps a brand visible, credible, and consistent.',
    image: '/images/broadcasting.jpg',
    imageAlt: 'Live digital broadcasting studio with production camera, stage lighting, and editing suite',
    ctaLabel: 'Discuss Media Production',
    metricValue: '4.2x',
    metricLabel: 'Average watch-through completion on produced video',
    deliverables: [
      'Corporate Films',
      'Advertisement Production',
      'Event Live Streaming',
      'Multi-Camera Production',
      'Post-Production & Editing',
    ],
    groups: [
      {
        id: 'film-video',
        label: 'Film & Video Production',
        tagline: 'Script to screen, produced to broadcast standard.',
        items: [
          'Corporate Video Production',
          'Advertisement Film Production',
          'Documentary Production',
          'Video Podcast Production',
          'YouTube Production',
          'Digital News & Media Production',
        ],
      },
      {
        id: 'live-broadcast',
        label: 'Live Broadcasting & Post-Production',
        tagline: 'Live coverage and finished edits, delivered fast.',
        items: [
          'Event Live Streaming',
          'Sports Live Streaming',
          'Multi-Camera Production',
          'Event Photography & Videography',
          'Post-Production & Editing',
          'Sports Highlights & Match Coverage',
        ],
      },
    ],
    stack: [
      'Multi-Camera Production',
      'Live Streaming',
      'Post-Production',
      'Motion Graphics',
      'Event Coverage',
    ],
    caseStudy: {
      client: 'Skyline Sports Network',
      challenge:
        'Weekly multi-venue fixtures needed live coverage and same-day highlights without a large in-house production team.',
      solution:
        'Built a repeatable multi-camera production kit with live switching, on-site edit, and same-day highlight delivery.',
      resultMetric: '4.2x',
      resultLabel: 'Average watch-through completion on published highlights',
    },
  },
];

export const CROSS_VERTICAL_CAPABILITIES: CapabilityItem[] = [
  {
    id: 'social-media',
    vertical: 'Marketing & Growth',
    title: 'Social Media Marketing',
    description:
      'Plan, produce, and manage social channels with a disciplined editorial calendar built around audience retention.',
    outcome: '3.4x organic engagement growth in 90 days',
  },
  {
    id: 'email-whatsapp',
    vertical: 'Marketing & Growth',
    title: 'Email & WhatsApp Marketing',
    description:
      'Orchestrate lifecycle email and WhatsApp Business journeys that keep customers informed and moving toward conversion.',
    outcome: '68% average campaign read rate',
  },
  {
    id: 'video-reels',
    vertical: 'Social & Creative',
    title: 'Video Editing & Reels',
    description:
      'Short-form video, product reels, and crisp motion edits engineered to make campaigns unmistakable in crowded feeds.',
    outcome: '4.2x average watch-through completion',
  },
  {
    id: 'ecommerce',
    vertical: 'Software & Applications',
    title: 'E-commerce Development',
    description:
      'High-speed storefronts, structured product catalogues, and frictionless checkout flows integrated directly with logistics.',
    outcome: 'Sub-1.2s storefront First Contentful Paint',
  },
];

export const PLATFORM_MODULES: PlatformModule[] = [
  {
    id: 'unified-inbox',
    category: 'Messaging',
    title: 'Unified Inbox',
    summary:
      'One chronological customer record consolidating WhatsApp, SMS, RCS, Email, and Instagram threads for support and sales teams.',
    latencyOrSpec: 'Single Customer Record',
    capabilities: ['Cross-channel thread stitching', 'SLA breach alerts', 'AI-assisted draft approvals'],
  },
  {
    id: 'whatsapp-api',
    category: 'Messaging',
    title: 'WhatsApp Business API',
    summary:
      'Verified business messaging with interactive template buttons, catalogue sync, and automated delivery notifications.',
    latencyOrSpec: '99.95% Delivery SLA',
    capabilities: ['Approved template management', 'Order & courier webhooks', 'Zero-drop webhook retries'],
  },
  {
    id: 'sms-rcs',
    category: 'Messaging',
    title: 'SMS & RCS Failover',
    summary:
      'Automatic channel switching from WhatsApp to rich RCS or carrier-grade SMS whenever a time-sensitive message remains unread.',
    latencyOrSpec: '90s Auto-Failover',
    capabilities: ['Configurable unread timers', 'Rich RCS carousels', 'Regional DLT compliance'],
  },
  {
    id: 'supportix',
    category: 'AI Products',
    title: 'Supportix',
    summary:
      'Context-aware customer support automation that resolves routine order, billing, and policy queries with clean human handover.',
    latencyOrSpec: '74% First-Touch Resolution',
    capabilities: ['Full conversation context transfer', 'Order lookup integrations', 'Tone-aligned draft review'],
  },
  {
    id: 'voicex',
    category: 'AI Products',
    title: 'VoiceX',
    summary:
      'Conversational Voice AI for inbound appointment scheduling, delivery confirmations, and multilingual call triage.',
    latencyOrSpec: '< 450ms Voice Turn',
    capabilities: ['Natural turn-taking', 'Live CRM screen-pop', 'Instant call transcript sync'],
  },
  {
    id: 'filegpt',
    category: 'AI Products',
    title: 'FileGPT',
    summary:
      'Private document intelligence allowing teams to query SOPs, technical manuals, and compliance archives with citation precision.',
    latencyOrSpec: 'Source-Cited Answers',
    capabilities: ['PDF, DOCX & CSV indexing', 'Role-based document access', 'Zero external model training'],
  },
];

export const INBOX_SCENARIOS: InboxScenario[] = [
  {
    id: 'failover',
    label: 'WhatsApp -> SMS',
    customerName: 'Ananya Mehta',
    initials: 'AM',
    channelMeta: 'WhatsApp · Order #48213',
    priority: 'Priority',
    inboundMessage: 'Hi, my order has not arrived yet. It was meant to be here yesterday.',
    inboundTime: '10:42 AM · Customer',
    failoverBanner: 'Unread 90s · WhatsApp to SMS failover armed',
    draftReply:
      'Hi Ananya — your parcel is out for delivery and scheduled to arrive by 6:00 PM today. Here is your live courier link.',
    draftTime: '10:43 AM · Acticos AI Draft',
    systemNote: 'Courier API verified · Dispatch ETA 6:00 PM IST',
    steps: [
      { label: 'Intent detected', detail: 'Delivery status inquiry' },
      { label: 'Channel selected', detail: 'WhatsApp with SMS fallback' },
      { label: 'Reply drafted', detail: 'Grounded in Courier API' },
      { label: 'Approval state', detail: 'Ready for one-click send' },
    ],
    actionLabel: 'Approve & Send',
    sentConfirmation: 'Delivered via WhatsApp · SMS failover disarmed at 10:43 AM',
  },
  {
    id: 'supportix',
    label: 'Supportix Triage',
    customerName: 'Vikram Kulkarni',
    initials: 'VK',
    channelMeta: 'Instagram DM · Ticket #9041',
    priority: 'VIP Account',
    inboundMessage: 'Need to update the GST billing address on invoice INV-2026-884 before month close.',
    inboundTime: '11:15 AM · Customer',
    failoverBanner: 'Supportix policy matched · Accounting webhook ready',
    draftReply:
      'Hi Vikram — I have updated the GSTIN on invoice INV-2026-884 and regenerated the PDF. A copy has been sent to your finance email.',
    draftTime: '11:15 AM · Supportix Draft',
    systemNote: 'ERP Invoice API synced · PDF regenerated',
    steps: [
      { label: 'Intent detected', detail: 'Billing GST modification' },
      { label: 'Record matched', detail: 'Invoice INV-2026-884' },
      { label: 'ERP action staged', detail: 'Tax profile validated' },
      { label: 'Smart handover', detail: 'Finance lead notified' },
    ],
    actionLabel: 'Execute & Send',
    sentConfirmation: 'Invoice updated and dispatched to finance@kulkarnigroup.in',
  },
  {
    id: 'voicex',
    label: 'VoiceX Call',
    customerName: 'Neha Sharma',
    initials: 'NS',
    channelMeta: 'VoiceX Inbound · Call #3319',
    priority: 'Callback',
    inboundMessage: 'Transcript: "Looking to book an enterprise walkthrough for 45 support seats next Tuesday."',
    inboundTime: '12:04 PM · VoiceX Summary',
    failoverBanner: 'Calendar slot held · Tuesday 3:00 PM IST',
    draftReply:
      'Hi Neha — thank you for speaking with our desk. Your 30-minute platform walkthrough is confirmed for Tuesday at 3:00 PM IST.',
    draftTime: '12:05 PM · WhatsApp Follow-Up',
    systemNote: 'Calendar invite staged · CRM deal created',
    steps: [
      { label: 'Voice transcript', detail: '45-seat enterprise inquiry' },
      { label: 'Calendar checked', detail: 'Tuesday 3:00 PM open' },
      { label: 'Follow-up drafted', detail: 'WhatsApp confirmation' },
      { label: 'Account assigned', detail: 'Routed to Solutions Team' },
    ],
    actionLabel: 'Confirm Slot',
    sentConfirmation: 'Calendar invite & WhatsApp confirmation sent to Neha Sharma',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    title: 'Understand',
    summary: 'We audit your business goals, customer journeys, operational bottlenecks, and technical constraints.',
    checkpoint: 'Discovery brief & baseline metrics sign-off',
  },
  {
    index: '02',
    title: 'Strategize',
    summary: 'We map the architecture, creative direction, channel mix, and phased milestones before writing code.',
    checkpoint: 'Technical blueprint & scope roadmap',
  },
  {
    index: '03',
    title: 'Create',
    summary: 'Engineering, design, and content teams build in parallel with transparent weekly working checkpoints.',
    checkpoint: 'Staging build & creative review gates',
  },
  {
    index: '04',
    title: 'Deliver',
    summary: 'We ship to production with automated QA, performance budgets, analytics tracking, and team onboarding.',
    checkpoint: 'Production launch & SLA verification',
  },
  {
    index: '05',
    title: 'Evolve',
    summary: 'We monitor live conversion and operational metrics, refining campaigns and product features continuously.',
    checkpoint: 'Monthly growth & optimization review',
  },
];

export const WHY_PILLARS: PillarItem[] = [
  {
    index: '01',
    title: 'Multiple capabilities under one roof',
    description:
      'Access engineering, creative direction, AI communication workflows, and growth marketing through a single accountable team—eliminating agency handoff friction.',
    featured: true,
  },
  {
    index: '02',
    title: 'Solutions built around your operations',
    description:
      'Every product, storefront, and automation flow is tailored to your commercial model rather than forced into rigid templates.',
    featured: true,
  },
  {
    index: '03',
    title: 'Automation with human precision',
    description:
      'We pair modern AI tools like Supportix and VoiceX with clear human escalation so customer experience stays fast and personal.',
  },
  {
    index: '04',
    title: 'End-to-end execution',
    description:
      'From initial architecture and brand positioning to production deployment and post-launch optimization, we own every phase.',
  },
  {
    index: '05',
    title: 'Built for long-term compounding',
    description:
      'We architect clean codebases, modular design systems, and durable customer communication channels that scale as you grow.',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Priyank Shah',
    role: 'Co-Founder',
    department: 'Management',
    bio: 'Sets the firm’s direction, partnerships, and long-term vision across every practice.',
    initials: 'PS',
    photo: priyankShahPhoto,
    focus: 'Vision · Partnerships',
  },
  {
    name: 'Shon Fernandes',
    role: 'Developer',
    department: 'Development',
    bio: 'Builds fast, resilient product experiences across the modern web stack.',
    initials: 'SF',
    photo: shonFernandesPhoto,
    focus: 'Web Platforms · APIs',
  },
  {
    name: 'Aarti Desvariya',
    role: 'Creative Director',
    department: 'Creative',
    bio: 'Owns brand identity, art direction, and the editorial quality of every launch.',
    initials: 'AD',
    photo: aartiDesvariyaPhoto,
    focus: 'Brand Systems · Art Direction',
  },
  {
    name: 'Ankita Chauhan',
    role: 'Performance Marketing Lead',
    department: 'Marketing',
    bio: 'Runs paid acquisition, lifecycle funnels, and performance reporting that compounds.',
    initials: 'AC',
    photo: ankitaChauhanPhoto,
    focus: 'Paid Media · Lifecycle',
  },
  {
    name: 'Ganesh Salkar',
    role: 'Managing Partner',
    department: 'Management',
    bio: 'Leads client governance and translates business goals into accountable delivery.',
    initials: 'GS',
    photo: ganeshSalkarPhoto,
    focus: 'Client Governance · Growth',
  },
  {
    name: 'Dhanashree Godke',
    role: 'Product Designer',
    department: 'Creative',
    bio: 'Shapes design systems into clear, accessible, high-conversion interfaces.',
    initials: 'DG',
    photo: dhanashreeGodkePhoto,
    focus: 'Product Design · UX Systems',
  },
  {
    name: 'Joseph Shetty',
    role: 'Full-Stack Developer',
    department: 'Development',
    bio: 'Connects front-end craft with dependable backend architecture and integrations.',
    initials: 'JS',
    photo: josephShettyPhoto,
    focus: 'Full-Stack · Integrations',
  },
  {
    name: 'Hema Tiwari',
    role: 'People & Culture Lead',
    department: 'Management',
    bio: 'Builds the people systems, culture, and hiring engine behind the delivery pods.',
    initials: 'HT',
    photo: hemaTiwariPhoto,
    focus: 'People · Culture',
  },
  {
    name: 'Mahima Redkar',
    role: 'Brand Strategist',
    department: 'Marketing',
    bio: 'Turns positioning into campaigns, stories, and content that earn attention.',
    initials: 'MR',
    photo: mahimaRedkarPhoto,
    focus: 'Brand Narrative · Content',
  },
  {
    name: 'Pooja Pal',
    role: 'Client Success Manager',
    department: 'Management',
    bio: 'Keeps every engagement on track with clear communication and measurable outcomes.',
    initials: 'PP',
    photo: poojaPalPhoto,
    focus: 'Client Success · Delivery',
  },
  {
    name: 'Priya Tiwari',
    role: 'Digital Growth Strategist',
    department: 'Digital',
    bio: 'Connects search, content, and digital touchpoints into one growth engine.',
    initials: 'PT',
    photo: priyaTiwariPhoto,
    focus: 'Digital Strategy · SEO',
  },
  {
    name: 'Vinay Pawar',
    role: 'Cloud & DevOps Engineer',
    department: 'Development',
    bio: 'Keeps production fast, observable, and secure across cloud infrastructure.',
    initials: 'VP',
    photo: vinayPawarPhoto,
    focus: 'Cloud · DevOps',
  },
];

export const JOB_ROLES: JobRole[] = [
  {
    id: 'fullstack',
    title: 'Senior Full-Stack Engineer',
    department: 'Engineering',
    location: 'Mumbai · Hybrid',
    type: 'Full-Time',
    summary:
      'Architect scalable TypeScript web platforms, high-throughput messaging webhooks, and Unified Inbox services.',
    requirements: [
      '3+ years building production React, TypeScript, and Node.js applications',
      'Experience designing REST/webhook APIs and relational database schemas',
      'Strong focus on clean UI performance and automated testing',
    ],
  },
  {
    id: 'product-designer',
    title: 'Product & Brand Designer',
    department: 'Design',
    location: 'Mumbai · Hybrid',
    type: 'Full-Time',
    summary:
      'Shape visual identity systems, responsive SaaS interfaces, and high-converting editorial landing experiences.',
    requirements: [
      'Strong portfolio across brand identity and component-driven UI systems',
      'Fluency in Figma auto-layout, typography hierarchy, and motion handoff',
      'Collaborative mindset working directly alongside frontend engineers',
    ],
  },
  {
    id: 'growth-lead',
    title: 'Performance & Lifecycle Growth Specialist',
    department: 'Growth',
    location: 'Mumbai · On-Site / Hybrid',
    type: 'Full-Time',
    summary:
      'Own paid acquisition funnels, WhatsApp & email retention workflows, and weekly revenue attribution reporting.',
    requirements: [
      'Proven track record managing Meta, Google, and B2B LinkedIn budgets',
      'Hands-on experience with CRM lifecycle automation and conversion tracking',
      'Analytical rigor with clear executive reporting habits',
    ],
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'failover-release',
    category: 'Product',
    date: 'November 2026',
    readTime: '3 min read',
    title: 'Introducing 90-Second WhatsApp-to-SMS Auto-Failover in Unified Inbox',
    excerpt:
      'Time-sensitive order, OTP, and delivery notifications now automatically fall back to carrier SMS or RCS whenever a WhatsApp message stays unread.',
    body: [
      'Customer communication fails most often in the gap between channels. When a parcel delivery alert or appointment reminder sits unread on WhatsApp due to patchy mobile data, businesses lose both visibility and trust.',
      'With our latest Unified Inbox release, teams can arm a configurable 90-second failover timer. If a WhatsApp message is not read within the threshold, Acticos automatically dispatches an approved DLT-compliant SMS or rich RCS fallback while keeping the entire thread inside one customer record.',
      'Early retail deployments have reduced missed delivery windows by 41% without adding manual work for support agents.',
    ],
  },
  {
    id: 'supportix-voicex',
    category: 'AI Suite',
    date: 'October 2026',
    readTime: '4 min read',
    title: 'Supportix & VoiceX Now Share One Connected Customer Context Layer',
    excerpt:
      'Inbound voice calls handled by VoiceX now sync transcripts, intent tags, and booked calendar slots directly into Supportix chat threads.',
    body: [
      'Customers rarely separate phone support from messaging support. Previously, calling a support desk forced teams to re-explain context that already existed in chat.',
      'By unifying VoiceX call intelligence with Supportix text triage, agents see every voice transcript alongside WhatsApp, Email, and Instagram messages—with instant AI-drafted follow-ups ready for one-click approval.',
    ],
  },
  {
    id: 'event-tech-expansion',
    category: 'Company',
    date: 'September 2026',
    readTime: '3 min read',
    title: 'Acticos Expands Integrated Event Management & Live Attendee Tech Practice',
    excerpt:
      'Combining architectural stage AV production with QR check-in workflows and WhatsApp attendee concierges for enterprise launches.',
    body: [
      'Corporate summits and product launches deserve the same technical reliability as digital software launches. Our expanded Event Management practice brings stage engineering, QR badge workflows, and real-time reel production together under one team.',
    ],
  },
];

export const LEGAL_DOCUMENTS: Record<string, { title: string; updated: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Updated November 2026',
    body: [
      'Acticos Infotech LLP collects only the contact and project inquiry details voluntarily submitted through our booking and consultation forms.',
      'We never sell client data to third-party brokers. All enterprise messaging and FileGPT document indexing runs under strict tenant isolation.',
      'For data access or deletion requests, contact sales@acticosinfotech.com.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'Updated November 2026',
    body: [
      'All marketing, creative, CRM, software, cloud, and media engagements are governed by mutually executed Statements of Work specifying deliverables, timelines, and IP transfer terms.',
      'Platform SLAs for Unified Inbox, WhatsApp Business API, and AI Products are provided per enterprise subscription agreement.',
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    updated: 'Updated November 2026',
    body: [
      'This site uses minimal essential session storage for interface state and respects browser Do Not Track preferences.',
      'No third-party cross-site advertising trackers are embedded on acticosinfotech.com.',
    ],
  },
};
