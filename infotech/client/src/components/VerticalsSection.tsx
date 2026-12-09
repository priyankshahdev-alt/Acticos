import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CROSS_VERTICAL_CAPABILITIES, PageRoute } from '../data/acticosData';
import { useCms } from '../cms/CmsProvider';

interface VerticalsSectionProps {
  onOpenBooking: (presetTopic?: string) => void;
  onNavigate: (route: PageRoute) => void;
  selectedVerticalId?: string | null;
}

export default function VerticalsSection({
  onOpenBooking,
  onNavigate,
}: VerticalsSectionProps) {
  const { services } = useCms();

  return (
    <section
      id="verticals"
      className="relative bg-[#151818] py-20 md:py-28 border-b border-white/10 scroll-mt-20"
    >
      {/* Subtle lime atmosphere, kept out of the reading path */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-[0.07]"
        style={{
          background:
            'radial-gradient(60% 100% at 20% 0%, #B9EF82 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-[1280px] mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-12 border-b border-white/10">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.16em] text-[#B9EF82] uppercase mb-3">
              Our Service Verticals
            </p>
            <h2
              className="font-bold tracking-[-0.025em] leading-[1.08] text-white"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
            >
              Everything your business needs to move{' '}
              <span className="font-editorial-italic text-[#B9EF82] font-medium">
                forward.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-white/60 leading-relaxed">
              {services.length} connected practices — marketing, creative, CRM, software,
              cloud, and media — delivered by one accountable team, so strategy, build,
              and growth never fall between vendors.
            </p>
          </div>
        </div>

        {/* Six Service Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((vertical, idx) => (
            <motion.button
              key={vertical.id}
              type="button"
              onClick={() => onNavigate({ type: 'vertical', id: vertical.id })}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.99 }}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F1E] p-6 text-left transition-colors duration-200 hover:border-[#B9EF82]/45 hover:bg-[#1F2422] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B9EF82] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#B9EF82] via-[#B9EF82]/60 to-transparent opacity-70 transition-opacity duration-200 group-hover:opacity-100"
              />

              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-sm text-[#B9EF82] tabular-nums">
                  {vertical.index}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/45 transition-colors group-hover:text-[#B9EF82]">
                  View service
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              <h3 className="mt-4 text-xl font-semibold leading-snug tracking-tight text-white">
                {vertical.title}
              </h3>

              <p className="mt-2 text-sm font-medium leading-relaxed text-[#B9EF82]">
                {vertical.tagline}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-white/60">
                {vertical.description}
              </p>

              <div className="mt-auto pt-5">
                <div className="flex flex-wrap gap-1.5">
                  {vertical.groups.slice(0, 3).map((group) => (
                    <span
                      key={group.id}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-white/55"
                    >
                      {group.label}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-white/35">
                    Discuss scope
                  </span>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/10 text-white/50 transition-colors group-hover:border-[#B9EF82] group-hover:bg-[#B9EF82] group-hover:text-[#151818]">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Cross-Vertical Outcomes */}
        <div className="mt-24 pt-16 border-t border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] text-[#B9EF82] uppercase mb-2">
                Measured Outcomes
              </p>
              <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                Work that compounds across{' '}
                <span className="font-editorial-italic text-[#B9EF82] font-medium">
                  every channel.
                </span>
              </h3>
            </div>
            <p className="text-sm md:text-base text-white/55 max-w-md">
              Capabilities shared across engagements to attract, convert, and retain
              customers — with the outcome stated up front.
            </p>
          </div>

          <div className="capabilities-grid border-t border-white/10">
            {CROSS_VERTICAL_CAPABILITIES.map((cap, idx) => (
              <motion.div
                key={cap.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 py-8 md:py-10 border-b border-white/10"
              >
                <div className="lg:col-span-2">
                  <div className="text-2xl font-semibold text-[#B9EF82] tabular-nums leading-none">
                    0{idx + 1}
                  </div>
                  <div className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/45 leading-relaxed">
                    {cap.vertical}
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <h4 className="text-lg md:text-xl font-semibold tracking-tight text-white transition-colors duration-200 group-hover:text-[#B9EF82]">
                    {cap.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-white/55 max-w-sm">
                    {cap.description}
                  </p>
                </div>

                <div className="lg:col-span-4 lg:border-l lg:border-white/10 lg:pl-8">
                  <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/40">
                    Outcome
                  </span>
                  <p className="text-sm md:text-base font-medium leading-relaxed text-[#B9EF82] tabular-nums max-w-[300px]">
                    {cap.outcome}
                  </p>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  <button
                    type="button"
                    onClick={() => onOpenBooking(cap.title)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-[#B9EF82] cursor-pointer"
                  >
                    <span>Discuss scope</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
