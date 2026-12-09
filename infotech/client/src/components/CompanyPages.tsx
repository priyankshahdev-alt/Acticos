import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { JOB_ROLES, NEWS_ARTICLES, PageRoute, PLATFORM_MODULES } from '../data/acticosData';
import { useCms } from '../cms/CmsProvider';
import { postApi } from '../utils/api';

gsap.registerPlugin(ScrollTrigger);

interface CompanyPagesProps {
  page:
    | { type: 'company'; id: 'about' | 'certificates' | 'contact' | 'team' | 'careers' }
    | { type: 'newsroom' };
  onNavigate: (route: PageRoute) => void;
  onOpenBooking: (presetTopic?: string) => void;
}

const TEAM_GROUPS: {
  index: string;
  department: 'Management' | 'Development' | 'Creative' | 'Marketing' | 'Digital';
  subtitle: string;
}[] = [
  {
    index: '01',
    department: 'Management',
    subtitle: 'Direction, planning, and accountability across the business.',
  },
  {
    index: '02',
    department: 'Development',
    subtitle: 'Engineering, web, mobile, and product delivery.',
  },
  {
    index: '03',
    department: 'Creative',
    subtitle: 'Brand identity, product interfaces, and motion design.',
  },
  {
    index: '04',
    department: 'Marketing',
    subtitle: 'Brand, campaigns, content, and growth.',
  },
  {
    index: '05',
    department: 'Digital',
    subtitle: 'Digital products, performance, and online experiences.',
  },
];

export default function CompanyPages({
  page,
  onNavigate,
  onOpenBooking,
}: CompanyPagesProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // About page interactive vertical explorer
  const [aboutVerticalIdx, setAboutVerticalIdx] = useState(0);

  // Team filter
  const [teamFilter, setTeamFilter] = useState<'All' | (typeof TEAM_GROUPS)[number]['department']>('All');

  // Careers state
  const [applyingRole, setApplyingRole] = useState<string | null>(null);
  const [appName, setAppName] = useState('');
  const [appEmail, setAppEmail] = useState('');
  const [appPortfolio, setAppPortfolio] = useState('');
  const [appError, setAppError] = useState<string | null>(null);
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appSubmitted, setAppSubmitted] = useState(false);

  // Newsroom state
  const [selectedArticleId, setSelectedArticleId] = useState<string>(NEWS_ARTICLES[0].id);

  // Contact page form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactDept, setContactDept] = useState('New Project Inquiry');
  const [contactTimeline, setContactTimeline] = useState('Within 1 Month');
  const [contactMsg, setContactMsg] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const { services, team: cmsTeam, heroImage: heroStudioImg, contact } = useCms();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.cp-reveal', {
        y: 18,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
      });

      gsap.from('.about-scroll-card', {
        y: 22,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.about-principles-grid',
          start: 'top 86%',
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [page]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    if (contactName.trim().length < 2) {
      setContactError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactMsg.trim().length < 10) {
      setContactError('Please share a brief description of your inquiry.');
      return;
    }

    try {
      setContactSubmitting(true);
      await postApi('/contacts', {
        fullName: contactName.trim(),
        email: contactEmail.trim(),
        company: contactCompany.trim(),
        phone: contactPhone.trim(),
        service: contactDept,
        message: `${contactMsg.trim()}\n\nProject timeline: ${contactTimeline}`,
        source: 'contact-page',
      });
      setContactSent(true);
    } catch (err) {
      setContactError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message. Please try again.'
      );
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <div ref={containerRef} className="bg-[#151818] text-white min-h-[75vh]">
      {/* 1. ABOUT US PAGE */}
      {page.type === 'company' && page.id === 'about' && (
        <div className="pb-24">
          {/* Hero + Studio Overview */}
          <div className="max-w-[1280px] mx-auto px-6 md:px-10 pt-12 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-16 border-b border-white/10">
              <div className="lg:col-span-6">
                <p className="cp-reveal text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-3">
                  About Acticos Infotech LLP
                </p>
                <h1
                  className="cp-reveal font-bold tracking-[-0.03em] leading-[1.06] text-white mb-5"
                  style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
                >
                  One connected partner for technology, creativity, and{' '}
                  <span className="font-editorial-italic text-[#B9EF82] font-medium">
                    growth.
                  </span>
                </h1>
                <p className="cp-reveal text-base text-white/60 leading-relaxed mb-4">
                  Acticos Infotech LLP was founded to eliminate the costly gap between
                  software engineering, brand design, automated customer communication,
                  and growth marketing.
                </p>
                <p className="cp-reveal text-base text-white/60 leading-relaxed mb-8">
                  Instead of managing six disconnected agencies with conflicting
                  timelines, our clients partner with one multidisciplinary studio in
                  Mumbai accountable for both the craft and the commercial outcome.
                </p>
                <div className="cp-reveal flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'company', id: 'team' })}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-[#080B12] text-sm font-semibold hover:bg-[#a8e223] transition-colors cursor-pointer"
                  >
                    <span>Meet Our Team</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBooking('Company Overview')}
                    className="px-6 py-3 rounded-full border border-white/15 bg-white text-[#080B12] text-sm font-semibold hover:bg-white/90 cursor-pointer"
                  >
                    Schedule Intro Call
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 cp-reveal">
                <div className="rounded-2xl overflow-hidden border border-white/10 aspect-[16/10]">
                  <img
                    src={heroStudioImg}
                    alt="Acticos Infotech LLP collaborative workspace"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Mission, Vision, Footprint */}
            <div className="pt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="cp-reveal p-7 rounded-2xl bg-[#1B1F1E] border border-white/10">
                <div className="font-mono text-xs text-[#B9EF82] mb-3">01 · Mission</div>
                <h2 className="text-xl font-bold mb-2">Practical Digital Leverage</h2>
                <p className="text-sm text-white/60 leading-relaxed">
                  Help ambitious businesses adopt clean engineering, human-centered design,
                  and automated WhatsApp &amp; AI workflows without operational bloat.
                </p>
              </div>
              <div className="cp-reveal p-7 rounded-2xl bg-[#1B1F1E] border border-white/10">
                <div className="font-mono text-xs text-[#B9EF82] mb-3">02 · Vision</div>
                <h2 className="text-xl font-bold mb-2">Connected Execution</h2>
                <p className="text-sm text-white/60 leading-relaxed">
                  Unify product engineering, marketing media, and live brand events into one
                  cohesive customer experience from first touch to repeat retention.
                </p>
              </div>
              <div className="cp-reveal p-7 rounded-2xl bg-[#1B1F1E] border border-white/10">
                <div className="font-mono text-xs text-[#B9EF82] mb-3">03 · Footprint</div>
                <h2 className="text-xl font-bold mb-2">Mumbai HQ, Global Delivery</h2>
                <p className="text-sm text-white/60 leading-relaxed">
                  Headquartered in Kandivali West, Mumbai with specialized pods delivering
                  software, communication APIs, and growth campaigns globally.
                </p>
              </div>
            </div>
          </div>

          {/* Dark Obsidian Founding Thesis & Scale Metrics */}
          <div className="bg-[#080B12] text-white py-20 md:py-24">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end pb-14 border-b border-white/10">
                <div className="lg:col-span-7">
                  <p className="font-mono text-xs tracking-[0.14em] text-white uppercase mb-3">
                    Why Acticos Exists
                  </p>
                  <h2
                    className="font-bold tracking-[-0.025em] leading-[1.08]"
                    style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}
                  >
                    Software fails when brand is an afterthought. Marketing stalls when
                    systems don&rsquo;t{' '}
                    <span className="font-editorial-italic text-[#B9EF82] font-medium">
                      connect.
                    </span>
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm md:text-base text-white/60 leading-relaxed">
                    Modern businesses rarely struggle from a lack of ideas—they struggle
                    when storefronts, CRM data, WhatsApp messaging, creative content, and
                    live events operate in silos. Acticos builds the connective tissue.
                  </p>
                </div>
              </div>

              <div className="pt-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
                <div>
                  <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
                    06
                  </div>
                  <div className="text-sm text-white font-medium mt-1">
                    Service Verticals
                  </div>
                  <div className="text-xs text-white/45 mt-1">
                    Marketing, Creative, CRM, Software, Cloud, and Media
                  </div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
                    03
                  </div>
                  <div className="text-sm text-white font-medium mt-1">
                    Proprietary AI Tools
                  </div>
                  <div className="text-xs text-white/45 mt-1">
                    Supportix, VoiceX, and FileGPT
                  </div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
                    12
                  </div>
                  <div className="text-sm text-white font-medium mt-1">
                    In-House Specialists
                  </div>
                  <div className="text-xs text-white/45 mt-1">
                    Zero outsourced core delivery
                  </div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
                    &lt; 90s
                  </div>
                  <div className="text-sm text-white font-medium mt-1">
                    Channel Failover SLA
                  </div>
                  <div className="text-xs text-white/45 mt-1">
                    WhatsApp to SMS &amp; RCS continuity
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Six-Service Architecture Explorer */}
          <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-20 md:py-24 border-b border-white/10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-2">
                  How Everything Fits Together
                </p>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                  Six practices working inside one unified{' '}
                  <span className="font-editorial-italic text-[#B9EF82] font-medium">
                    model.
                  </span>
                </h2>
              </div>
              <p className="text-sm text-white/60 max-w-md">
                Select any practice below to inspect how it plugs into our shared client
                delivery workflow.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 space-y-3">
                {services.map((vert, idx) => {
                  const selected = idx === aboutVerticalIdx;
                  return (
                    <button
                      key={vert.id}
                      type="button"
                      onClick={() => setAboutVerticalIdx(idx)}
                      className={`w-full text-left p-5 rounded-2xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#232A26] border-[#B9EF82]/40 shadow-xs'
                          : 'bg-transparent border-white/10 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-1">
                        <span className="font-mono text-xs text-[#B9EF82] tabular-nums">
                          {vert.index}
                        </span>
                        <span className="font-mono text-xs text-white/45 tabular-nums">
                          {vert.metricValue}
                        </span>
                      </div>
                      <div className="text-lg font-bold text-white">{vert.title}</div>
                      <div className="text-xs text-white/45 mt-1">{vert.tagline}</div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                {(() => {
                  const active = services[aboutVerticalIdx] ?? services[0];
                  return (
                    <div className="h-full rounded-2xl bg-[#1B1F1E] border border-white/10/10 overflow-hidden flex flex-col justify-between">
                      <div className="grid grid-cols-1 sm:grid-cols-12">
                        <div className="sm:col-span-5 relative min-h-[220px] bg-slate-900">
                          <img
                            src={active.image}
                            alt={active.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
                          <div>
                            <div className="font-mono text-xs text-[#B9EF82] mb-1">
                              Practice {active.index}
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">
                              {active.title}
                            </h3>
                            <p className="text-sm text-white/60 leading-relaxed">
                              {active.heroSummary}
                            </p>
                          </div>
                          <div className="space-y-2 pt-3 border-t border-white/10">
                            {active.deliverables.map((d) => (
                              <div
                                key={d}
                                className="flex items-center gap-2 text-xs text-white/60"
                              >
                                <Check className="w-3.5 h-3.5 text-[#B9EF82] shrink-0" />
                                <span>{d}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="px-6 py-4 bg-[#151818] border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xs text-white/60">
                          Featured outcome: {active.caseStudy.client} ({active.caseStudy.resultMetric})
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate({ type: 'vertical', id: active.id })}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B9EF82] hover:underline cursor-pointer"
                        >
                          <span>Open {active.title} Page</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* 5 Operating Principles */}
          <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-20 md:py-24 border-b border-white/10">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-2">
                How We Operate
              </p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                Five principles guiding every engagement.
              </h2>
            </div>

            <div className="about-principles-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  index: '01',
                  title: 'Outcomes over deliverables',
                  body: 'We measure success by qualified pipeline, response speed, and checkout conversion—not deck counts or lines of code.',
                },
                {
                  index: '02',
                  title: 'Engineering meets editorial taste',
                  body: 'Designers and engineers collaborate from day one so interfaces feel calm, crisp, and fast in production.',
                },
                {
                  index: '03',
                  title: 'AI with clean human handover',
                  body: 'Supportix and VoiceX automate repetitive volume while routing nuanced edge cases directly to your team with full context.',
                },
                {
                  index: '04',
                  title: 'Transparent weekly cadence',
                  body: 'Every sprint ships to a live staging environment with clear milestone checkpoints and zero surprise scope drift.',
                },
                {
                  index: '05',
                  title: 'Built to compound over years',
                  body: 'We write maintainable TypeScript, structured design tokens, and documented workflows your internal team can own.',
                },
                {
                  index: '06',
                  title: 'Verified compliance by default',
                  body: 'From TRAI DLT registration to tenant-isolated document indexing, enterprise governance is built in from launch.',
                },
              ].map((item) => (
                <div
                  key={item.index}
                  className="about-scroll-card p-6 rounded-2xl bg-[#1B1F1E] border border-white/10 flex flex-col justify-between gap-4"
                >
                  <div className="font-mono text-xs text-[#B9EF82] tabular-nums">
                    {item.index}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-white/60 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Executive Leadership & Platform Stack */}
          <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Leadership Spotlight */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-2">
                    Leadership
                  </p>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                    Accountable partners on every account.
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {cmsTeam.slice(0, 2).map((partner) => (
                    <div
                      key={partner.name}
                      className="rounded-2xl overflow-hidden bg-[#1B1F1E] border border-white/10"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0F1420]">
                        <img
                          src={partner.photo}
                          alt={`${partner.name} — ${partner.role}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080B12]/85 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <div className="font-mono text-[11px] text-white">
                            {partner.role}
                          </div>
                          <div className="text-xl font-bold">{partner.name}</div>
                        </div>
                      </div>
                      <div className="p-4 text-xs text-white/60 leading-relaxed">
                        {partner.bio}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'company', id: 'team' })}
                    className="text-sm font-semibold text-[#B9EF82] hover:underline cursor-pointer"
                  >
                    Meet all 12 specialists →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'company', id: 'certificates' })}
                    className="text-sm font-semibold text-white/60 hover:text-white hover:underline cursor-pointer"
                  >
                    View compliance &amp; certificates →
                  </button>
                </div>
              </div>

              {/* Proprietary Platform Suite */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-2">
                    In-House Software
                  </p>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                    Proprietary communication &amp; AI tools.
                  </h2>
                </div>

                <div className="space-y-4">
                  {PLATFORM_MODULES.slice(0, 4).map((mod) => (
                    <div
                      key={mod.id}
                      className="p-5 rounded-2xl bg-[#1B1F1E] border border-white/10 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="text-xs font-medium text-white/45 mb-1">
                          {mod.category} ·{' '}
                          <span className="font-mono text-[#B9EF82]">
                            {mod.latencyOrSpec}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white mb-1">
                          {mod.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                          {mod.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 rounded-2xl bg-[#1B1F1E] text-white flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-base font-bold">
                      Want to see Supportix, VoiceX, or Unified Inbox live?
                    </div>
                    <div className="text-xs text-white/45 mt-0.5">
                      30-minute tailored walkthrough with our engineering leads.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBooking('About Us — Platform Demo')}
                    className="px-5 py-2.5 rounded-full bg-white text-[#080B12] text-xs font-semibold hover:bg-slate-200 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Book a Demo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CERTIFICATES PAGE */}
      {page.type === 'company' && page.id === 'certificates' && (
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 pt-8 pb-24">
          <div className="max-w-3xl pb-12 border-b border-white/10">
            <p className="cp-reveal text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-3">
              Compliance &amp; Recognitions
            </p>
            <h1
              className="cp-reveal font-bold tracking-[-0.03em] leading-[1.06] text-white mb-4"
              style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.3rem)' }}
            >
              Verified standards across engineering and{' '}
              <span className="font-editorial-italic text-[#B9EF82] font-medium">
                messaging.
              </span>
            </h1>
            <p className="cp-reveal text-base text-white/60 leading-relaxed">
              Every client application, WhatsApp Business API integration, and AI workflow
              runs under documented telecom, incorporation, and security standards.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                code: 'LLP-REG · INDIA',
                title: 'Acticos Infotech LLP Incorporation',
                authority: 'Ministry of Corporate Affairs',
                detail:
                  'Registered Limited Liability Partnership operating with full statutory compliance, GST registration, and audited commercial governance.',
              },
              {
                code: 'META · WABA',
                title: 'WhatsApp Business API Architecture',
                authority: 'Meta Cloud Messaging Standards',
                detail:
                  'Verified template governance, opt-in ledger tracking, and reliable webhook delivery with 90-second SMS failover.',
              },
              {
                code: 'TRAI · DLT',
                title: 'Telecom DLT & RCS Compliance',
                authority: 'Indian Carrier Messaging Framework',
                detail:
                  'End-to-end Entity ID, Sender Header, and Content Template compliance ensuring uninterrupted transactional SMS & RCS delivery.',
              },
              {
                code: 'SEC · TENANT',
                title: 'Isolated Enterprise AI Indexing',
                authority: 'Acticos Platform Security Baseline',
                detail:
                  'Role-scoped document indexing for FileGPT and Supportix with zero cross-tenant data leakage or public model training.',
              },
            ].map((cert) => (
              <div
                key={cert.code}
                className="cp-reveal p-7 rounded-2xl bg-[#1B1F1E] border border-white/10 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="font-mono text-xs text-[#B9EF82]">{cert.code}</span>
                    <ShieldCheck className="w-5 h-5 text-[#B9EF82]" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-1.5">{cert.title}</h2>
                  <div className="text-xs font-medium text-white/45 mb-3">
                    {cert.authority}
                  </div>
                  <p className="text-sm text-white/60 leading-relaxed">{cert.detail}</p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/45">
                  <span>Active standing · 2026</span>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(`Compliance Packet (${cert.title})`)}
                    className="font-semibold text-[#B9EF82] hover:underline cursor-pointer"
                  >
                    Request compliance packet
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. TEAM PAGE */}
      {page.type === 'company' && page.id === 'team' && (
        <div className="pb-24">
          {/* Dark Atmospheric Team Hero */}
          <div className="bg-[#080B12] text-white py-16 md:py-24 relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              aria-hidden="true"
            >
              <img
                src={heroStudioImg}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080B12] via-[#080B12]/70 to-[#080B12]/80" />
            </div>

            <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
              <div className="lg:col-span-7">
                <p className="cp-reveal font-mono text-xs tracking-[0.16em] text-white uppercase mb-4">
                  Our Teams · Acticos Infotech LLP
                </p>
                <h1
                  className="cp-reveal font-bold tracking-[-0.03em] leading-[1.04] text-white"
                  style={{ fontSize: 'clamp(2.4rem, 4.2vw, 3.85rem)' }}
                >
                  Different teams. One shared{' '}
                  <span className="font-editorial-italic text-[#B8F135] font-medium">
                    goal.
                  </span>
                </h1>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <p className="cp-reveal text-base text-white/55 leading-relaxed">
                  Leadership, engineers, brand directors, and digital growth analysts
                  working inside unified delivery pods—built for accountability from brief
                  to production launch.
                </p>
                <div className="cp-reveal grid grid-cols-3 gap-6 pt-5 border-t border-white/15">
                  <div>
                    <div className="text-2xl md:text-3xl font-bold text-white tabular-nums">
                      12
                    </div>
                    <div className="text-xs text-white/45 mt-0.5">Specialists</div>
                  </div>
                  <div>
                    <div className="text-2xl md:text-3xl font-bold text-white tabular-nums">
                      05
                    </div>
                    <div className="text-xs text-white/45 mt-0.5">Core Practices</div>
                  </div>
                  <div>
                    <div className="text-2xl md:text-3xl font-bold text-white">
                      1 Pod
                    </div>
                    <div className="text-xs text-white/45 mt-0.5">Per Engagement</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            {/* Department Filter Links */}
            <div className="pt-10 pb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
              <div className="cp-reveal flex flex-wrap items-center gap-6">
                {(
                  [
                    'All',
                    'Management',
                    'Development',
                    'Creative',
                    'Marketing',
                    'Digital',
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setTeamFilter(tab)}
                    className={`pb-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      teamFilter === tab
                        ? 'border-[#B9EF82] text-white'
                        : 'border-transparent text-white/45 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigate({ type: 'company', id: 'careers' })}
                className="text-xs font-semibold text-[#B9EF82] hover:underline cursor-pointer pb-2"
              >
                Join the team · View open roles →
              </button>
            </div>

            {/* Pure Studio Photography Grid */}
            <div className="mt-12 space-y-16">
              {TEAM_GROUPS.filter(
                (grp) => teamFilter === 'All' || grp.department === teamFilter
              ).map((grp) => {
                const members = cmsTeam.filter(
                  (m) => m.department === grp.department
                );
                const photographed = members.filter((m) => Boolean(m.photo));
                const extended = members.filter((m) => !m.photo);

                return (
                  <div
                    key={grp.index}
                    className="pb-14 border-b border-white/10 last:border-b-0"
                  >
                    {/* Practice Header Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end mb-8">
                      <div className="lg:col-span-6">
                        <div className="font-mono text-xs text-[#B9EF82] tabular-nums mb-1.5">
                          {grp.index} · Practice
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                          {grp.department}
                        </h2>
                      </div>
                      <div className="lg:col-span-6 lg:text-right flex flex-col lg:items-end justify-end">
                        <p className="text-sm text-white/60 max-w-md">{grp.subtitle}</p>
                        <span className="font-mono text-xs text-white/45 mt-1 tabular-nums">
                          {members.length} Specialists
                        </span>
                      </div>
                    </div>

                    {/* Photographed Members Grid (uniform card sizing across practices) */}
                    {photographed.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {photographed.map((member) => (
                          <article
                            key={member.name}
                            className="cp-reveal group rounded-2xl overflow-hidden bg-[#1B1F1E] border border-white/10 flex flex-col transition-shadow duration-200 hover:shadow-md"
                          >
                            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0F1420]">
                              <img
                                src={member.photo}
                                alt={`${member.name} — ${member.role}`}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#080B12]/90 via-[#080B12]/20 to-transparent" />
                              <div className="absolute bottom-4 left-4 right-4 text-white">
                                <div className="font-mono text-[11px] text-white uppercase tracking-wider mb-0.5">
                                  {member.role}
                                </div>
                                <h3 className="text-xl font-bold tracking-tight">
                                  {member.name}
                                </h3>
                              </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                              <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                                {member.bio}
                              </p>
                              {member.focus && (
                                <div className="pt-3 border-t border-white/10 font-mono text-[11px] text-white/45">
                                  {member.focus}
                                </div>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                    )}

                    {/* Clean Typographic Row for Extended Practice Specialists */}
                    {extended.length > 0 && (
                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {extended.map((member) => (
                          <div
                            key={member.name}
                            className="p-6 rounded-2xl bg-[#1B1F1E] border border-white/10 flex items-start justify-between gap-6"
                          >
                            <div className="space-y-1.5">
                              <div className="text-xs font-semibold text-white">
                                {member.role}
                              </div>
                              <h3 className="text-lg font-bold text-white">
                                {member.name}
                              </h3>
                              <p className="text-sm text-white/60 leading-relaxed">
                                {member.bio}
                              </p>
                            </div>
                            {member.focus && (
                              <div className="font-mono text-[11px] text-white/45 text-right shrink-0">
                                {member.focus}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dark Closing Culture Banner */}
          <div className="max-w-[1280px] mx-auto px-6 md:px-10 mt-14">
            <div className="rounded-2xl bg-[#1B1F1E] text-white p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="max-w-xl">
                <div className="font-mono text-xs text-white uppercase tracking-wider mb-2">
                  Work With Our Team
                </div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">
                  Ready to pair a dedicated Acticos pod with your next launch?
                </h2>
                <p className="text-sm text-white/60 leading-relaxed">
                  Whether you are hiring a cross-functional partner or looking to join
                  our engineering, design, or growth practices, we would love to connect.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Team & Pod Consultation')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#080B12] text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'company', id: 'careers' })}
                  className="px-6 py-3 rounded-full border border-white/20 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  View Open Roles
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. CAREERS PAGE */}
      {page.type === 'company' && page.id === 'careers' && (
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 pt-8 pb-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10">
            <div className="max-w-2xl">
              <p className="cp-reveal text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-3">
                Careers at Acticos
              </p>
              <h1
                className="cp-reveal font-bold tracking-[-0.03em] leading-[1.06] text-white mb-3"
                style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.3rem)' }}
              >
                Build your career with{' '}
                <span className="font-editorial-italic text-[#B9EF82] font-medium">
                  purpose.
                </span>
              </h1>
              <p className="cp-reveal text-base text-white/60">
                Join engineers, designers, and strategists shipping production products
                and measurable digital growth.
              </p>
            </div>

            <div className="cp-reveal font-mono text-xs text-white/45 tabular-nums shrink-0">
              {JOB_ROLES.length} Open Positions · Mumbai &amp; Hybrid
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              {JOB_ROLES.map((role) => (
                <div
                  key={role.id}
                  className="cp-reveal p-7 rounded-2xl bg-[#1B1F1E] border border-white/10 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/45">
                    <span>
                      {role.department} · {role.location} · {role.type}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white">{role.title}</h2>
                  <p className="text-sm text-white/60 leading-relaxed">{role.summary}</p>
                  <ul className="space-y-2 pt-2">
                    {role.requirements.map((req) => (
                      <li
                        key={req}
                        className="flex items-start gap-2 text-xs text-white/60"
                      >
                        <Check className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setApplyingRole(role.title);
                        setAppSubmitted(false);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#080B12] text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      <span>Apply for {role.title}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Inline Application Box */}
            <div className="lg:col-span-5">
              <div className="p-7 rounded-2xl bg-[#1B1F1E] text-white border border-white/10 sticky top-24">
                {appSubmitted ? (
                  <div className="py-8 text-center space-y-4">
                    <CheckCircle2 className="w-10 h-10 text-white mx-auto" />
                    <h3 className="text-xl font-bold">Application Submitted</h3>
                    <p className="text-sm text-white/60 leading-relaxed">
                      Thank you, {appName}. Our hiring lead will review your application
                      for {applyingRole || 'Open Role'} and reply to {appEmail}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAppSubmitted(false);
                        setAppName('');
                        setAppEmail('');
                        setAppPortfolio('');
                      }}
                      className="px-5 py-2 rounded-full border border-white/20 text-xs font-semibold hover:bg-white/10 cursor-pointer"
                    >
                      Submit another
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setAppError(null);
                      if (appName.trim().length < 2) {
                        setAppError('Please enter your full name.');
                        return;
                      }
                      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(appEmail.trim())) {
                        setAppError('Please enter a valid email address.');
                        return;
                      }
                      try {
                        setAppSubmitting(true);
                        await postApi('/careers', {
                          role: applyingRole || 'General Talent Application',
                          fullName: appName.trim(),
                          email: appEmail.trim(),
                          portfolioUrl: appPortfolio.trim(),
                        });
                        setAppSubmitted(true);
                      } catch (err) {
                        setAppError(
                          err instanceof Error
                            ? err.message
                            : 'Unable to submit application.'
                        );
                      } finally {
                        setAppSubmitting(false);
                      }
                    }}
                    className="space-y-4"
                  >
                    {appError && (
                      <div className="p-2.5 rounded-lg bg-red-500/15 border border-red-400/30 text-xs text-red-200">
                        {appError}
                      </div>
                    )}
                    <div className="pb-3 border-b border-white/10">
                      <div className="font-mono text-xs text-[#B9EF82] mb-1">
                        Quick Application
                      </div>
                      <h3 className="text-lg font-bold">
                        {applyingRole || 'General Talent Application'}
                      </h3>
                    </div>
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={appName}
                        onChange={(e) => setAppName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={appEmail}
                        onChange={(e) => setAppEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">
                        Portfolio / GitHub / LinkedIn URL
                      </label>
                      <input
                        type="url"
                        value={appPortfolio}
                        onChange={(e) => setAppPortfolio(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={appSubmitting}
                      className="w-full py-3 rounded-full bg-white text-[#080B12] text-sm font-semibold hover:bg-slate-200 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {appSubmitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. CONTACT US PAGE */}
      {page.type === 'company' && page.id === 'contact' && (
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 pt-10 pb-24">
          {/* Intro */}
          <div className="cp-reveal pb-10 border-b border-white/10">
            <p className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-4">
              Contact Us
            </p>
            <h1
              className="font-bold tracking-[-0.03em] leading-[1.04] text-white mb-5"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 3.9rem)' }}
            >
              Let&rsquo;s start a practical{' '}
              <span className="font-editorial-italic text-[#B9EF82] font-medium">
                conversation.
              </span>
            </h1>
            <p className="text-base md:text-lg text-white/60 leading-relaxed max-w-4xl">
              Reach out for custom engineering scopes, Unified Inbox &amp; WhatsApp API
              onboarding, creative retainers, or corporate event production.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Direct contact details */}
            <div className="lg:col-span-5 cp-reveal">
              <div className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#B9EF82] mb-3">
                Reach us directly
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white mb-8">
                {contact.companyName}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-white/45 mb-2">
                    Call
                  </div>
                  <a
                    href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                    className="block text-base font-medium text-white tabular-nums transition-colors hover:text-[#B9EF82]"
                  >
                    {contact.phone}
                  </a>
                  <div className="text-xs text-white/45 mt-2">{contact.phoneHours}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-white/45 mb-2">
                    Email
                  </div>
                  <a
                    href={`mailto:${contact.email}`}
                    className="block text-base font-medium text-white break-all transition-colors hover:text-[#B9EF82]"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>

              <a
                href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>

              <div className="mt-8 pt-8 border-t border-white/10">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-white/45 mb-2">
                  Office
                </div>
                <div className="divide-y divide-white/10">
                  <div className="py-4 text-sm leading-relaxed text-white/60">
                    <div className="text-white font-semibold mb-1">
                      {contact.address1Label}
                    </div>
                    <p>{contact.address1}</p>
                  </div>
                  <div className="py-4 text-sm leading-relaxed text-white/60">
                    <div className="text-white font-semibold mb-1">
                      {contact.address2Label}
                    </div>
                    <p>{contact.address2}</p>
                  </div>
                  <div className="py-4 text-sm leading-relaxed text-white/60">
                    <div className="text-white font-semibold mb-1">
                      {contact.address3Label}
                    </div>
                    <p>{contact.address3}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Enquiry form */}
            <div className="lg:col-span-7 cp-reveal">
            <div className="p-7 sm:p-9 rounded-2xl bg-[#1B1F1E] border border-white/10">
              {contactSent ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2 className="w-10 h-10 text-[#B9EF82] mx-auto" />
                  <h2 className="text-2xl font-bold">Inquiry Sent</h2>
                  <p className="text-sm text-white/60 max-w-md mx-auto">
                    Thank you, {contactName}. Our {contactDept} team will get back to you
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setContactSent(false);
                      setContactName('');
                      setContactEmail('');
                      setContactCompany('');
                      setContactPhone('');
                      setContactMsg('');
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#B9EF82] text-[#151818] text-sm font-semibold hover:bg-[#a9e46d] cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                  <div className="pb-6 mb-1 border-b border-white/10">
                    <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B9EF82] mb-2">
                      Project Enquiry
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white">
                      Tell us what you need
                    </h2>
                    <p className="text-sm text-white/45 leading-relaxed mt-1.5">
                      Share a few details about your project and our solutions desk will
                      get back to you.
                    </p>
                  </div>
                  {contactError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-500/15 border border-red-400/30 text-xs text-red-200"
                    >
                      {contactError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white/70 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-4 py-3 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-white/70 mb-1.5">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-4 py-3 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white/70 mb-1.5">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={contactCompany}
                        onChange={(e) => setContactCompany(e.target.value)}
                        placeholder="Your company"
                        className="w-full px-4 py-3 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-white/70 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+91 98200 00000"
                        className="w-full px-4 py-3 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white/70 mb-1.5">
                        Department
                      </label>
                      <select
                        value={contactDept}
                        onChange={(e) => setContactDept(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      >
                        <option value="New Project Inquiry">New Project Inquiry</option>
                        <option value="Platform & AI Demo">Platform &amp; AI Demo</option>
                        <option value="Client Support Desk">Client Support Desk</option>
                        <option value="Partnerships & Events">Partnerships &amp; Events</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-white/70 mb-1.5">
                        Project Timeline
                      </label>
                      <select
                        value={contactTimeline}
                        onChange={(e) => setContactTimeline(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135]"
                      >
                        <option value="Within 1 Month">Within 1 Month</option>
                        <option value="1–3 Months">1&ndash;3 Months</option>
                        <option value="3–6 Months">3&ndash;6 Months</option>
                        <option value="6+ Months">6+ Months</option>
                        <option value="Exploring Options">Exploring Options</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white/70 mb-1.5">
                      How can we help? *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder="Share project objectives, preferred timelines, or technical requirements..."
                      className="w-full px-4 py-3 rounded-lg bg-[#151818] border border-white/15 text-sm text-white focus:outline-none focus:border-[#B8F135] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={contactSubmitting}
                    className="w-full py-3.5 rounded-full bg-[#B9EF82] text-[#151818] text-sm font-semibold hover:bg-[#a9e46d] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {contactSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                  <p className="text-[11px] text-center text-white/45 leading-relaxed">
                    Your details are used only to respond to this enquiry.
                  </p>
                </form>
              )}
            </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. NEWSROOM PAGE */}
      {page.type === 'newsroom' && (
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 pt-8 pb-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10">
            <div>
              <p className="cp-reveal text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-3">
                Newsroom
              </p>
              <h1
                className="cp-reveal font-bold tracking-[-0.03em] leading-[1.06] text-white"
                style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.3rem)' }}
              >
                Releases, launches, and company{' '}
                <span className="font-editorial-italic text-[#B9EF82] font-medium">
                  updates.
                </span>
              </h1>
            </div>

            <div className="cp-reveal font-mono text-xs text-white/45 tabular-nums shrink-0">
              {NEWS_ARTICLES.length} Published Dispatches
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              {NEWS_ARTICLES.map((article) => {
                const selected = article.id === selectedArticleId;
                return (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setSelectedArticleId(article.id)}
                    className={`w-full text-left p-6 rounded-2xl border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#232A26] border-[#B9EF82]/40 shadow-xs'
                        : 'bg-transparent border-white/10 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="text-xs text-white/45 mb-2">
                      {article.category} · {article.date} · {article.readTime}
                    </div>
                    <h2 className="text-lg font-bold text-white mb-1.5">
                      {article.title}
                    </h2>
                    <p className="text-sm text-white/60 line-clamp-2">{article.excerpt}</p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {(() => {
                const activeArticle =
                  NEWS_ARTICLES.find((a) => a.id === selectedArticleId) ??
                  NEWS_ARTICLES[0];
                return (
                  <article className="p-8 sm:p-10 rounded-2xl bg-[#1B1F1E] border border-white/10 space-y-5">
                    <div className="text-xs font-medium text-white">
                      {activeArticle.category} · {activeArticle.date} ·{' '}
                      {activeArticle.readTime}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      {activeArticle.title}
                    </h2>
                    <div className="space-y-4 text-base text-white/60 leading-relaxed pt-2 border-t border-white/10">
                      {activeArticle.body.map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                    </div>
                  </article>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
