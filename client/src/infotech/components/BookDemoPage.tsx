import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  HERO_STUDIO_IMAGE,
  PLATFORM_MODULES,
  PageRoute,
  VERTICALS,
} from '../data/acticosData';
import { postApi } from '../utils/api';
import { useCms } from '../cms/CmsProvider';

gsap.registerPlugin(ScrollTrigger);

interface BookDemoPageProps {
  initialTopic: string;
  onNavigate: (route: PageRoute) => void;
}

const DEMO_TRACKS = [
  'Platform & Unified Inbox',
  'Supportix / VoiceX / FileGPT',
  'Digital Marketing & Growth',
  'Social Media & Creative Studio',
  'CRM, ERP & Business Automation',
  'Software, Website & App Development',
  'AI, Cloud & Emerging Technologies',
  'Media Production & Broadcasting',
];

const DEMO_DAYS = [
  { id: 'tue', day: 'Tue', date: '02 Dec', label: 'Tuesday, 2 Dec' },
  { id: 'wed', day: 'Wed', date: '03 Dec', label: 'Wednesday, 3 Dec' },
  { id: 'thu', day: 'Thu', date: '04 Dec', label: 'Thursday, 4 Dec' },
  { id: 'fri', day: 'Fri', date: '05 Dec', label: 'Friday, 5 Dec' },
  { id: 'mon', day: 'Mon', date: '08 Dec', label: 'Monday, 8 Dec' },
];

const DEMO_TIMES = ['11:00 AM IST', '02:30 PM IST', '04:30 PM IST', '06:00 PM IST'];

const VOLUME_OPTIONS = [
  '1 – 10 team seats',
  '11 – 50 team seats',
  '50+ enterprise seats',
  'Project / Launch engagement',
];

const DEMO_FAQS = [
  {
    q: 'What happens during the 30-minute walkthrough?',
    a: 'You meet directly with an engineering lead and solutions partner—not a scripted sales rep. We inspect your current stack, demonstrate Unified Inbox, Supportix, VoiceX, or FileGPT against a scenario like yours, and map concrete implementation milestones.',
  },
  {
    q: 'Can we cover both custom engineering and creative/marketing in one call?',
    a: 'Yes. Many Acticos engagements combine a headless storefront or SaaS build with UI/UX systems, WhatsApp automation, and performance media. We bring the relevant vertical leads onto the same session.',
  },
  {
    q: 'Do you assist with Meta WhatsApp Business API and TRAI DLT onboarding?',
    a: 'Yes. Our messaging engineering team manages WABA verification, DLT entity/template approvals, and 90-second SMS/RCS failover setup as part of platform onboarding.',
  },
  {
    q: 'Is FileGPT and Supportix data isolated per client?',
    a: 'Every enterprise deployment runs with strict tenant isolation, role-based access rules, and zero public model training on your internal SOPs, PDFs, or customer transcripts.',
  },
];

export default function BookDemoPage({ initialTopic, onNavigate }: BookDemoPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const { contact } = useCms();

  const [selectedTrack, setSelectedTrack] = useState<string>(() =>
    initialTopic && initialTopic !== 'Platform Demo' ? initialTopic : DEMO_TRACKS[0]
  );
  const [selectedDayId, setSelectedDayId] = useState<string>(DEMO_DAYS[0].id);
  const [selectedTime, setSelectedTime] = useState<string>(DEMO_TIMES[1]);
  const [teamScale, setTeamScale] = useState<string>(VOLUME_OPTIONS[1]);
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const [activeModuleId, setActiveModuleId] = useState(PLATFORM_MODULES[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    if (initialTopic && initialTopic !== 'Platform Demo') {
      setSelectedTrack(initialTopic);
    } else {
      setSelectedTrack(DEMO_TRACKS[0]);
    }
    setConfirmed(false);
    setError(null);
  }, [initialTopic]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.demo-reveal', {
        y: 18,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
      });

      gsap.from('.demo-scroll-card', {
        y: 22,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.demo-modules-band',
          start: 'top 86%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const selectedDayObj = DEMO_DAYS.find((d) => d.id === selectedDayId) ?? DEMO_DAYS[0];
  const activeModule =
    PLATFORM_MODULES.find((m) => m.id === activeModuleId) ?? PLATFORM_MODULES[0];

  const trackOptions = DEMO_TRACKS.includes(selectedTrack)
    ? DEMO_TRACKS
    : [selectedTrack, ...DEMO_TRACKS];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(workEmail.trim())) {
      setError('Please provide a valid work email address.');
      return;
    }

    if (phone.trim() && phone.trim().replace(/\D/g, '').length < 8) {
      setError('Please enter a valid WhatsApp or phone number, or leave it blank.');
      return;
    }

    try {
      setSubmitting(true);
      await postApi('/demos', {
        focusArea: selectedTrack,
        preferredDate: selectedDayObj.label,
        preferredTime: selectedTime,
        fullName: fullName.trim(),
        workEmail: workEmail.trim(),
        company: company.trim(),
        phone: phone.trim(),
        teamScope: teamScale,
        notes: notes.trim(),
        source: 'book-a-demo',
      });
      setConfirmed(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit demo request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="bg-[#151818] text-white min-h-[80vh]">
      {/* 1. Split Hero + Interactive Scheduler */}
      <section className="pt-12 pb-20 md:pt-16 md:pb-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative & Session Blueprint */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="demo-reveal text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-3">
                Acticos Solutions Desk · 30-Minute Live Session
              </p>
              <h1
                className="demo-reveal font-bold tracking-[-0.03em] leading-[1.05] text-white mb-5"
                style={{ fontSize: 'clamp(2.35rem, 3.8vw, 3.55rem)' }}
              >
                See Acticos in live{' '}
                <span className="font-editorial-italic text-[#B9EF82] font-medium">
                  operation.
                </span>
              </h1>
              <p className="demo-reveal text-base text-white/60 leading-relaxed">
                Pick a time slot to walk through Unified Inbox, 90-second WhatsApp-to-SMS
                failover, Supportix, VoiceX, or a tailored software, creative, and growth
                scope directly with our leads.
              </p>
            </div>

            {/* What the 30-Min Call Covers */}
            <div className="demo-reveal rounded-2xl bg-[#1B1F1E] border border-white/10 p-6 space-y-5">
              <div className="text-xs font-mono uppercase tracking-wider text-white/45">
                Session Agenda
              </div>

              <div className="space-y-4">
                {[
                  {
                    step: '01',
                    title: 'Architecture & Workflow Audit',
                    detail: 'Review your current channels, storefront, or operational bottlenecks.',
                  },
                  {
                    step: '02',
                    title: 'Live Platform & AI Sandbox',
                    detail: 'Test real routing rules, voice transcripts, and document citations.',
                  },
                  {
                    step: '03',
                    title: 'Timeline, SLA & Pod Scope',
                    detail: 'Leave with clear milestone windows, integration steps, and pricing.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-3.5 pb-4 border-b border-white/10 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono text-xs font-semibold text-white tabular-nums pt-0.5">
                      {item.step}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">{item.title}</div>
                      <p className="text-xs text-white/60 leading-relaxed mt-0.5">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Studio Snapshot + Direct Line */}
            <div className="demo-reveal rounded-2xl overflow-hidden border border-white/10 bg-[#080B12] text-white">
              <div className="relative h-36 overflow-hidden">
                <img
                  src={HERO_STUDIO_IMAGE}
                  alt="Acticos Infotech LLP studio in Mumbai"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080B12] via-[#080B12]/50 to-transparent" />
                <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between text-xs">
                  <span className="font-mono text-white">Mumbai Studio · Direct Desk</span>
                  <span className="text-white/55">Mon – Fri</span>
                </div>
              </div>
              <div className="p-5 space-y-2.5 text-xs text-white/55">
                <div className="text-lg font-bold text-white pb-0.5">
                  {contact.companyName}
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-white shrink-0" />
                  <a href={`mailto:${contact.email}`} className="hover:text-white break-all">
                    {contact.email}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-white shrink-0" />
                  <a
                    href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                    className="hover:text-white tabular-nums"
                  >
                    {contact.phone}
                  </a>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-white shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <div className="space-y-1.5">
                      <div>
                        <span className="text-white font-medium">
                          {contact.address1Label}
                        </span>
                        <p className="text-white/55">{contact.address1}</p>
                      </div>
                      <div>
                        <span className="text-white font-medium">
                          {contact.address2Label}
                        </span>
                        <p className="text-white/55">{contact.address2}</p>
                      </div>
                      <div>
                        <span className="text-white font-medium">
                          {contact.address3Label}
                        </span>
                        <p className="text-white/55">{contact.address3}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Booking Console */}
          <div className="lg:col-span-7 demo-reveal">
            <div className="rounded-2xl bg-[#1B1F1E] border border-white/10 p-6 sm:p-9">
              {confirmed ? (
                <div className="py-10 text-center space-y-6">
                  <div className="w-14 h-14 rounded-full bg-[#B9EF82]/15 text-[#B9EF82] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-2">
                    <div className="font-mono text-xs text-[#B9EF82] uppercase tracking-wider">
                      Walkthrough Scheduled
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white">
                      You&rsquo;re booked, {fullName}.
                    </h2>
                    <p className="text-sm text-white/55 max-w-md mx-auto leading-relaxed">
                      A calendar invite and meeting link for your 30-minute walkthrough have
                      been prepared for{' '}
                      <span className="font-semibold text-white">{workEmail}</span>.
                    </p>
                  </div>

                  <div className="max-w-md mx-auto rounded-xl bg-[#151818] border border-white/10 p-5 text-left space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-white/10">
                      <span className="text-white/45">Focus Track</span>
                      <span className="font-semibold text-white text-right">
                        {selectedTrack}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-white/10">
                      <span className="text-white/45">Date &amp; Time</span>
                      <span className="font-semibold text-white tabular-nums text-right">
                        {selectedDayObj.label} · {selectedTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-white/45">Scale / Engagement</span>
                      <span className="font-medium text-white text-right">
                        {teamScale}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmed(false);
                        setNotes('');
                      }}
                      className="px-5 py-2.5 rounded-full border border-white/20 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Modify or book another slot
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate({ type: 'home' })}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B9EF82] text-[#151818] text-sm font-semibold hover:bg-[#a9e46d] transition-colors cursor-pointer"
                    >
                      <span>Back to Overview</span>
                      <ArrowRight className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} noValidate className="space-y-7">
                  {/* Step 1: Track Selection */}
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <label className="text-xs font-mono uppercase tracking-wider text-white/45">
                        01 · Select Focus Area
                      </label>
                      <span className="text-xs font-medium text-[#B9EF82]">
                        {selectedTrack}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {trackOptions.map((track) => {
                        const active = selectedTrack === track;
                        return (
                          <button
                            key={track}
                            type="button"
                            onClick={() => setSelectedTrack(track)}
                            className={`px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-semibold border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              active
                                ? 'bg-[#B8F135] text-[#151818] border-[#B8F135]'
                                : 'bg-[#151818] text-white border-white/10 hover:border-white/30'
                            }`}
                          >
                            <span className="truncate">{track}</span>
                            {active && (
                              <Check className="w-4 h-4 text-[#B8F135] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Date & Time Picker */}
                  <div className="pt-6 border-t border-white/10 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-mono uppercase tracking-wider text-white/45 inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#B9EF82]" />
                        <span>02 · Preferred Date &amp; Time (IST)</span>
                      </span>
                      <span className="text-xs text-white/45 inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        <span>30 mins</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {DEMO_DAYS.map((d) => {
                        const active = d.id === selectedDayId;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setSelectedDayId(d.id)}
                            className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#B8F135] text-[#151818] border-[#B8F135]'
                                : 'bg-[#151818] border-white/10 text-white hover:bg-white/10'
                            }`}
                          >
                            <div className="text-[11px] font-medium opacity-75">{d.day}</div>
                            <div className="text-sm font-bold tabular-nums mt-0.5">
                              {d.date}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {DEMO_TIMES.map((time) => {
                        const active = time === selectedTime;
                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() => setSelectedTime(time)}
                            className={`py-2.5 px-3 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#B9EF82] text-[#151818] border-[#B9EF82]'
                                : 'bg-[#151818] text-white border-white/15 hover:border-white/35'
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Contact Details */}
                  <div className="pt-6 border-t border-white/10 space-y-4">
                    <div className="text-xs font-mono uppercase tracking-wider text-white/45">
                      03 · Your Details
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
                      >
                        {error}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="demo-name"
                          className="block text-xs font-semibold text-white mb-1.5"
                        >
                          Full Name *
                        </label>
                        <input
                          id="demo-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ananya Deshmukh"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B9EF82]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="demo-email"
                          className="block text-xs font-semibold text-white mb-1.5"
                        >
                          Work Email *
                        </label>
                        <input
                          id="demo-email"
                          type="email"
                          required
                          value={workEmail}
                          onChange={(e) => setWorkEmail(e.target.value)}
                          placeholder="ananya@company.com"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B9EF82]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="demo-company"
                          className="block text-xs font-semibold text-white mb-1.5"
                        >
                          Company
                        </label>
                        <input
                          id="demo-company"
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Organization name"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B9EF82]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="demo-phone"
                          className="block text-xs font-semibold text-white mb-1.5"
                        >
                          Phone / WhatsApp
                        </label>
                        <input
                          id="demo-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98200 00000"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B9EF82]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="demo-scale"
                          className="block text-xs font-semibold text-white mb-1.5"
                        >
                          Team / Scope
                        </label>
                        <select
                          id="demo-scale"
                          value={teamScale}
                          onChange={(e) => setTeamScale(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B9EF82]"
                        >
                          {VOLUME_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="demo-notes"
                        className="block text-xs font-semibold text-white mb-1.5"
                      >
                        What would you like us to prepare? (Optional)
                      </label>
                      <textarea
                        id="demo-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Share specific integrations, monthly message volume, or launch targets..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#151818] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B9EF82] resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-xs text-white/45 tabular-nums">
                      Selected: <strong className="text-white">{selectedDayObj.label}</strong>{' '}
                      at <strong className="text-white">{selectedTime}</strong>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2.5 pl-6 pr-2.5 py-2.5 rounded-full bg-[#B9EF82] text-[#151818] text-sm font-semibold hover:bg-[#a9e46d] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{submitting ? 'Confirming...' : 'Confirm Live Demo Slot'}</span>
                      <span className="w-8 h-8 rounded-full bg-[#B8F135] text-[#0B0F17] flex items-center justify-center">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dark Interactive Walkthrough Module Explorer */}
      <section className="demo-modules-band bg-[#080B12] text-white py-20 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-white uppercase mb-3">
                Live Sandbox Preview
              </p>
              <h2
                className="font-bold tracking-[-0.025em] leading-[1.08]"
                style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)' }}
              >
                Inspect what we demonstrate live on your call.
              </h2>
            </div>
            <p className="text-sm text-white/55 max-w-md">
              Select any product or communication module to see the capabilities we walk
              through in real time.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {PLATFORM_MODULES.map((mod) => {
                const active = mod.id === activeModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveModuleId(mod.id)}
                    className={`demo-scroll-card p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F1420] border-[#B8F135]/60 text-white'
                        : 'bg-transparent border-white/10 text-white/55 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-sm">{mod.title}</span>
                      <span className="font-mono text-[11px] text-[#B8F135]">
                        {mod.latencyOrSpec}
                      </span>
                    </div>
                    <div className="text-xs text-white/40 mt-1">{mod.category}</div>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeModule.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7 demo-scroll-card rounded-2xl bg-[#0F1420] border border-white/12 p-7 sm:p-9 space-y-6"
              >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <div className="font-mono text-xs text-[#B8F135] uppercase tracking-wider mb-1">
                    {activeModule.category} · {activeModule.latencyOrSpec}
                  </div>
                  <h3 className="text-2xl font-bold text-white">{activeModule.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTrack(activeModule.title);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-full bg-[#B8F135] text-[#080B12] text-xs font-semibold hover:bg-[#a8e223] transition-colors cursor-pointer"
                >
                  Focus demo on {activeModule.title}
                </button>
              </div>

              <p className="text-sm sm:text-base text-white/55 leading-relaxed">
                {activeModule.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {activeModule.capabilities.map((cap, idx) => (
                  <div
                    key={cap}
                    className="p-4 rounded-xl bg-[#080B12] border border-white/10 space-y-1.5"
                  >
                    <div className="font-mono text-[11px] text-[#B8F135] tabular-nums">
                      0{idx + 1}
                    </div>
                    <div className="text-xs font-medium text-white leading-snug">{cap}</div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-white/40">
                <span>Need a custom service practice demo instead?</span>
                <div className="flex flex-wrap gap-3">
                  {VERTICALS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onNavigate({ type: 'vertical', id: v.id })}
                      className="text-white/75 hover:text-white transition-colors cursor-pointer"
                    >
                      {v.title}
                    </button>
                  ))}
                </div>
              </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 3. Pre-Demo FAQ */}
      <section className="py-20 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase mb-2">
              Before We Meet
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-3">
              Common questions ahead of a walkthrough.
            </h2>
            <p className="text-sm text-white/60 leading-relaxed">
              Need immediate answers for procurement or technical security review? Email{' '}
              <a
                href={`mailto:${contact.email}`}
                className="text-[#B9EF82] font-semibold hover:underline"
              >
                {contact.email}
              </a>
              .
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {DEMO_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-[#1B1F1E] border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-white/45 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-sm text-white/60 leading-relaxed border-t border-white/10 pt-4">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
