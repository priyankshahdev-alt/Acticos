import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PageRoute } from '../data/acticosData';
import { useCms } from '../cms/CmsProvider';

gsap.registerPlugin(ScrollTrigger);

interface VerticalDetailPageProps {
  verticalId: string;
  onNavigate: (route: PageRoute) => void;
  onOpenBooking: (presetTopic?: string) => void;
}

export default function VerticalDetailPage({
  verticalId,
  onNavigate,
  onOpenBooking,
}: VerticalDetailPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const { services } = useCms();

  const currentIndex = services.findIndex((v) => v.id === verticalId);
  const vertical = services[currentIndex >= 0 ? currentIndex : 0];
  const nextVertical = services[(currentIndex + 1) % services.length];

  const titleParts = vertical.title.split(' & ');
  const groupCount = vertical.groups.length;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.vp-reveal', {
        y: 18,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
      });

      gsap.from('.vp-row', {
        y: 16,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.vp-rows',
          start: 'top 90%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, [verticalId]);

  return (
    <div ref={pageRef} className="bg-[#151818] text-white">
      {/* Hero */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-16 md:pb-24 border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] opacity-[0.08]"
          style={{
            background:
              'radial-gradient(55% 100% at 15% 0%, #B9EF82 0%, transparent 70%)',
          }}
        />
        <div className="relative max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <div className="vp-reveal font-mono text-xs text-[#B9EF82] tabular-nums mb-3">
                  Service {vertical.index} · Platform Practice
                </div>
                <h1
                  className="vp-reveal font-bold tracking-[-0.03em] leading-[1.06] text-white mb-4"
                  style={{ fontSize: 'clamp(2.2rem, 3.9vw, 3.5rem)' }}
                >
                  {titleParts[0]}{' '}
                  {titleParts.length > 1 && (
                    <>
                      &amp;{' '}
                      <span className="font-editorial-italic text-[#B9EF82] font-medium">
                        {titleParts.slice(1).join(' & ')}
                      </span>
                    </>
                  )}
                </h1>
                <p className="vp-reveal text-lg font-medium text-[#B9EF82] mb-3">
                  {vertical.tagline}
                </p>
                <p className="vp-reveal text-base text-white/65 leading-relaxed max-w-xl mb-8">
                  {vertical.heroSummary}
                </p>

                <div className="vp-reveal flex flex-wrap items-center gap-4 mb-10">
                  <button
                    type="button"
                    onClick={() => onOpenBooking(vertical.title)}
                    className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#B9EF82] text-[#151818] text-sm font-semibold hover:bg-[#a9e46d] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B9EF82]"
                  >
                    <span>Start a project</span>
                    <span className="w-8 h-8 rounded-full bg-[#151818] text-[#B9EF82] flex items-center justify-center">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'company', id: 'contact' })}
                    className="px-6 py-3 rounded-full border border-white/15 bg-white/[0.04] text-sm font-semibold text-white hover:border-white/30 hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    Talk to the practice lead
                  </button>
                </div>
              </div>

              <div className="vp-reveal pt-6 border-t border-white/10 grid grid-cols-3 gap-5">
                <div>
                  <div className="text-3xl font-bold text-white tabular-nums">
                    {vertical.metricValue}
                  </div>
                  <div className="text-xs text-white/50 mt-1 leading-snug">
                    {vertical.metricLabel}
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white tabular-nums">
                    {String(groupCount).padStart(2, '0')}
                  </div>
                  <div className="text-xs text-white/50 mt-1 leading-snug">
                    Core service areas
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white tabular-nums">
                    {vertical.groups.reduce((total, group) => total + group.items.length, 0)}
                  </div>
                  <div className="text-xs text-white/50 mt-1 leading-snug">
                    Specialist tracks
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="vp-reveal relative h-full min-h-[360px] rounded-2xl overflow-hidden border border-white/10 bg-[#101312]">
                <img
                  src={vertical.image}
                  alt={vertical.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151818] via-[#151818]/35 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex flex-wrap gap-2 text-xs text-white/70 font-mono">
                  {vertical.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/15 bg-[#151818]/60 px-2.5 py-1 backdrop-blur-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Architecture */}
      <section className="py-20 md:py-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-8 border-b border-white/10 mb-2">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.16em] text-[#B9EF82] uppercase mb-2">
                Service Architecture
              </p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
                What we build &amp; deliver in{' '}
                <span className="text-[#B9EF82]">{vertical.shortTitle}</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm text-white/55 leading-relaxed">
                Every engagement is scoped from these tracks, then sequenced around your
                launch window, team, and operating constraints.
              </p>
            </div>
          </div>

          <div className="vp-rows">
            {vertical.groups.map((group, idx) => (
              <div
                key={group.id}
                className="vp-row group grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 py-8 md:py-9 border-b border-white/10"
              >
                <div className="lg:col-span-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#B9EF82] tabular-nums">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <h3 className="text-lg md:text-xl font-semibold tracking-tight text-white transition-colors duration-200 group-hover:text-[#B9EF82]">
                      {group.label}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs md:text-sm text-white/45 leading-relaxed max-w-[260px]">
                    {group.tagline}
                  </p>
                </div>

                <div className="lg:col-span-7">
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-white/70"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[9px] h-px w-3 shrink-0 bg-[#B9EF82]/70"
                        />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  <button
                    type="button"
                    onClick={() => onOpenBooking(`${vertical.title} — ${group.label}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-[#B9EF82] cursor-pointer"
                  >
                    <span className="border-b border-transparent pb-0.5 transition-colors group-hover:border-[#B9EF82]/40">
                      Scope this track
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Outcome & Next Service */}
      <section className="bg-[#101312] py-20 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="rounded-2xl border border-white/10 bg-[#1B1F1E] p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="font-mono text-xs text-[#B9EF82] uppercase tracking-wider">
                Featured outcome · {vertical.caseStudy.client}
              </div>
              <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                {vertical.caseStudy.solution}
              </h3>
              <p className="text-sm text-white/55 leading-relaxed max-w-2xl">
                Challenge: {vertical.caseStudy.challenge}
              </p>
            </div>

            <div className="lg:col-span-4 lg:border-l lg:border-white/10 lg:pl-8">
              <div className="text-4xl md:text-5xl font-bold text-[#B9EF82] tabular-nums">
                {vertical.caseStudy.resultMetric}
              </div>
              <div className="text-sm text-white/55 mt-2">
                {vertical.caseStudy.resultLabel}
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'home' })}
              className="inline-flex items-center gap-2 text-sm text-white/55 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to overview</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ type: 'vertical', id: nextVertical.id })}
              className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#B9EF82] text-[#151818] text-sm font-semibold hover:bg-[#a9e46d] transition-colors cursor-pointer"
            >
              <span>Next service: {nextVertical.shortTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
