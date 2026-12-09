export type DivisionId = 'sports-events' | 'infotech' | 'international';

export interface DivisionItem {
  id: DivisionId;
  index: string;
  brandPrefix: string;
  title: string;
  shortTagline: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  logoUrl: string;
  logoAlt: string;
  accentHex: string;
  washHex: string;
  accentTextHex: string;
  scrimClass: string;
  glowClass: string;
  ctaBgClass: string;
  ctaLabel: string;
  websiteUrl: string;
  websiteDomain: string;
  headlineStat: string;
  headlineStatLabel: string;
}

const CTA_CLASS =
  'bg-[#C8FF63] text-[#080A07] hover:brightness-95 focus-visible:ring-[#C8FF63]';

export const DIVISIONS: DivisionItem[] = [
  {
    id: 'international',
    index: '01',
    brandPrefix: 'Acticos',
    title: 'International',
    shortTagline: 'Chemical Supply',
    description:
      'Chemical raw materials, specialty ingredients, pharmaceuticals, personal care and animal nutrition.',
    imageUrl: '/src/assets/images/card_international_1796809485035.jpg',
    imageAlt: 'Precision borosilicate laboratory glassware illuminated by warm golden amber light',
    logoUrl: '/assets/logos/acticos-international.png',
    logoAlt: 'Acticos International logo',
    accentHex: '#C8FF63',
    washHex: '#F7A51B',
    accentTextHex: '#080A07',
    scrimClass:
      'bg-gradient-to-t from-[#0A0704] via-[#0A0704]/70 to-[#0A0704]/15',
    glowClass: 'group-hover:ring-[#C8FF63]/50',
    ctaBgClass: CTA_CLASS,
    ctaLabel: 'Visit website',
    websiteUrl: 'https://acticosinternational.com/',
    websiteDomain: 'acticosinternational.com',
    headlineStat: '24 Countries',
    headlineStatLabel: 'Verified manufacturing & freight sourcing corridors',
  },
  {
    id: 'infotech',
    index: '02',
    brandPrefix: 'Acticos',
    title: 'Infotech',
    shortTagline: 'Digital & Tech',
    description:
      'Web and app development, software solutions, digital marketing and performance ads.',
    imageUrl: '/src/assets/images/card_infotech_1796809484627.jpg',
    imageAlt: 'Minimalist software engineering studio with deep cobalt ambient glass reflections',
    logoUrl: '/assets/logos/acticos-infotech.png',
    logoAlt: 'Acticos Infotech logo',
    accentHex: '#C8FF63',
    washHex: '#2F6BFF',
    accentTextHex: '#080A07',
    scrimClass:
      'bg-gradient-to-t from-[#04060B] via-[#05080F]/70 to-[#05080F]/15',
    glowClass: 'group-hover:ring-[#C8FF63]/50',
    ctaBgClass: CTA_CLASS,
    ctaLabel: 'Visit website',
    websiteUrl: 'https://acticosinfotech.com/',
    websiteDomain: 'acticosinfotech.com',
    headlineStat: '85+',
    headlineStatLabel: 'Web platforms & custom software systems shipped',
  },
  {
    id: 'sports-events',
    index: '03',
    brandPrefix: 'Acticos',
    title: 'Sports & Events',
    shortTagline: 'Live Sports',
    description:
      'Cricket tournaments, corporate sports, event management and end-to-end cricket services.',
    imageUrl: '/src/assets/images/card_sports_events_1796809484607.jpg',
    imageAlt: 'Floodlit modern cricket stadium pitch during a night tournament',
    logoUrl: '/assets/logos/acticos-sports.png',
    logoAlt: 'Acticos Sports and Events logo',
    accentHex: '#C8FF63',
    washHex: '#C8FF63',
    accentTextHex: '#080A07',
    scrimClass:
      'bg-gradient-to-t from-[#050706] via-[#050706]/70 to-[#050706]/15',
    glowClass: 'group-hover:ring-[#C8FF63]/50',
    ctaBgClass: CTA_CLASS,
    ctaLabel: 'Visit website',
    websiteUrl: 'https://sevan295sports-adzo.vercel.app/',
    websiteDomain: 'sevan295sports-adzo.vercel.app',
    headlineStat: '120+',
    headlineStatLabel: 'Tournaments & live corporate events executed',
  },
];
