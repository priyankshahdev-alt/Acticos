import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { WHY_PILLARS } from '../data/acticosData';
import { useCms } from '../cms/CmsProvider';

gsap.registerPlugin(ScrollTrigger);

const DEPARTMENTS = ['All', 'Management', 'Development', 'Creative', 'Marketing', 'Digital'] as const;

export default function WhyAndTeamSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [departmentFilter, setDepartmentFilter] =
    useState<(typeof DEPARTMENTS)[number]>('All');
  const { team: teamMembers } = useCms();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.pillar-reveal', {
        y: 20,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.pillars-bento',
          start: 'top 88%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const photographedTeam = teamMembers.filter((m) => Boolean(m.photo));
  const visibleMembers =
    departmentFilter === 'All'
      ? photographedTeam
      : photographedTeam.filter((m) => m.department === departmentFilter);

  return (
    <section
      ref={sectionRef}
      className="bg-[#151818] py-20 md:py-28 border-b border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        {/* Why Choose Acticos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.16em] text-[#B9EF82] uppercase mb-3">
              Why Choose Acticos
            </p>
            <h2
              className="font-bold tracking-[-0.025em] leading-[1.08] text-white"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
            >
              The right expertise. One connected{' '}
              <span className="font-editorial-italic text-[#B9EF82] font-medium">
                Partner.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-white/60 leading-relaxed">
              We bring software engineering, creative direction, performance marketing, and
              AI customer automation together—with one team accountable for the business
              outcome.
            </p>
          </div>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="pillars-bento grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {WHY_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.index}
              initial={{ opacity: 0, y: 26, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -5, scale: 1.01 }}
              className={`p-7 rounded-2xl bg-[#1B1F1E] border border-white/10 hover:border-[#B9EF82]/40 hover:bg-[#1F2422] transition-colors flex flex-col gap-5 ${
                pillar.featured
                  ? 'md:col-span-2 lg:col-span-3'
                  : idx === 4
                    ? 'md:col-span-2 lg:col-span-2'
                    : 'md:col-span-1 lg:col-span-2'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#B9EF82] tabular-nums">
                  {pillar.index}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight text-white mb-2">
                  {pillar.title}
                </h3>
                <p className="text-sm text-white/60 leading-relaxed max-w-2xl">
                  {pillar.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Adjacent Client Attribution & Proof */}
        <div className="mt-10 p-7 sm:p-9 rounded-2xl bg-[#1B1F1E] border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <blockquote className="text-lg sm:text-xl font-medium text-white leading-relaxed">
              &ldquo;Replacing separate dev, creative, and messaging vendors with Acticos
              cut our order-support response time from 42 minutes to under 90 seconds and
              lifted repeat checkout conversions across WhatsApp by 34% in one
              quarter.&rdquo;
            </blockquote>
            <div className="mt-4 text-sm text-white/55">
              <span className="font-semibold text-white">Siddharth Rao</span>
              <span aria-hidden="true"> · </span>
              <span>Head of Digital Commerce, Meridian Retail India</span>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-6 lg:border-l lg:border-white/10 lg:pl-8">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#B9EF82] tabular-nums">
                +34%
              </div>
              <div className="text-xs text-white/50 mt-1">
                Repeat checkout lift in Q1 post-launch
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#B9EF82] tabular-nums">
                74%
              </div>
              <div className="text-xs text-white/50 mt-1">
                Tier-1 inquiries resolved via Supportix
              </div>
            </div>
          </div>
        </div>

        {/* Our Teams Preview Section */}
        <div id="team" className="mt-24 pt-16 border-t border-white/10 scroll-mt-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] text-[#B9EF82] uppercase mb-2">
                Our Teams
              </p>
              <h2
                className="font-bold tracking-[-0.025em] leading-[1.08] text-white"
                style={{ fontSize: 'clamp(2rem, 3.2vw, 2.9rem)' }}
              >
                Different teams. One shared{' '}
                <span className="font-editorial-italic text-[#B9EF82] font-medium">
                  goal.
                </span>
              </h2>
            </div>

            {/* Department Filter Links */}
            <div
              className="flex flex-wrap items-center gap-5 self-start lg:self-auto"
              aria-label="Filter team by department"
            >
              {DEPARTMENTS.map((dept) => {
                const active = departmentFilter === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setDepartmentFilter(dept)}
                    className={`pb-1.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#B9EF82] text-white'
                        : 'border-transparent text-white/50 hover:text-white'
                    }`}
                  >
                    {dept === 'All' ? 'All' : dept}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="team-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleMembers.map((member, idx) => (
                <motion.div
                  key={`${member.department}-${member.name}`}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -6 }}
                  className="h-full"
                >
                  <article className="group/card relative flex h-full flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#141817] p-2 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.95)] transition-[border-color,box-shadow] duration-500 hover:border-[#B9EF82]/55 hover:shadow-[0_30px_70px_-24px_rgba(0,0,0,0.95)]">
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[18px] bg-[#F5F4EE]">
                      <img
                        src={member.photo}
                        alt={`${member.name} — ${member.role}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover/card:scale-[1.02]"
                      />
                      <div className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-black/5" />

                      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between p-3">
                        <span className="rounded-full border border-black/10 bg-white/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-black/55 backdrop-blur-sm">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="rounded-full bg-[#151818] px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#B9EF82]">
                          {member.department}
                        </span>
                      </div>
                    </div>

                    <div className="relative flex-1 px-3 pb-4 pt-4">
                      <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B9EF82]">
                        {member.role}
                      </div>
                      <h3 className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-white">
                        {member.name}
                      </h3>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <span className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-white/65">
                          {member.focus}
                        </span>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B9EF82]" />
                      </div>
                    </div>
                  </article>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
