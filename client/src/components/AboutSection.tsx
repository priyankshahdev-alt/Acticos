import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

const GOVERNANCE_POINTS = [
  'Audited operational processes',
  'Unified group governance',
  'Cross-border logistics',
];

export function AboutSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-neutral-200/80 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="mb-3 inline-flex items-center rounded-full bg-[#0A0A0A] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C8FF63]">
              The group
            </p>
            <h2
              id="about-heading"
              className="text-3xl font-bold tracking-tight text-[#0A0A0A] text-balance sm:text-4xl"
            >
              About Acticos Group
            </h2>
            <span
              aria-hidden="true"
              className="mt-5 block h-1 w-12 rounded-full bg-[#C8FF63]"
            />
            <p className="mt-4 text-sm text-neutral-500">
              Multi-vertical execution / Governance / Global partnerships
            </p>

            <ul className="mt-7 space-y-3">
              {GOVERNANCE_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2.5 text-sm text-neutral-700">
                  <Check className="h-4 w-4 shrink-0 text-[#C8FF63]" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
              A multi-vertical enterprise driven by innovation, execution and impact. Acticos
              Group brings together businesses across Sports &amp; Events, Technology &amp; Digital
              Solutions, and Chemical Distribution to create meaningful opportunities for people,
              businesses and communities.
            </p>

            <p className="text-sm leading-relaxed text-neutral-500 sm:text-base">
              Each division operates with specialized leadership, audited operational processes, and
              dedicated domain talent—backed by unified group governance and cross-border logistics.
            </p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-12 h-[300px] w-full overflow-hidden rounded-[24px] border border-neutral-200 bg-neutral-100 sm:mt-16 sm:h-[380px] lg:h-[420px]"
        >
          {!imgError ? (
            <img
              src="/src/assets/images/showcase_enterprise_impact_1796809485735.jpg"
              alt="Modern architectural atrium of Acticos Group corporate headquarters"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-100 text-sm text-neutral-500">
              Acticos Group Headquarters
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
          />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-white sm:bottom-7 sm:left-8 sm:right-8">
            <div>
              <p className="font-mono text-xs text-white/75">Enterprise Operating Model</p>
              <p className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
                Three specialized verticals. One unified standard of delivery.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
