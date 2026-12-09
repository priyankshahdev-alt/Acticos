import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PROCESS_STEPS } from '../data/acticosData';

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  onOpenBooking: (presetTopic?: string) => void;
}

export default function ProcessSection({ onOpenBooking }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [selectedStep, setSelectedStep] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 65%',
              end: 'bottom 75%',
              scrub: true,
            },
          }
        );
      }

      gsap.from('.process-step-card', {
        y: 22,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.process-grid',
          start: 'top 90%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const currentStep = PROCESS_STEPS[selectedStep] ?? PROCESS_STEPS[0];

  return (
    <section
      id="process"
      ref={sectionRef}
      className="bg-[#101312] text-white py-24 md:py-32 border-b border-white/10 scroll-mt-20"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-medium tracking-[0.16em] text-[#B9EF82] uppercase mb-3">
            How We Work
          </p>
          <h2
            className="font-bold tracking-[-0.025em] leading-[1.08] text-white mb-5"
            style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)' }}
          >
            One clear path from brief to{' '}
            <span className="font-editorial-italic text-[#B9EF82] font-medium">
              outcome.
            </span>
          </h2>
          <p className="text-base md:text-lg text-white/60 leading-relaxed tracking-[0.01em]">
            A disciplined delivery rhythm keeps scope, quality, and communication
            predictable—whether we are shipping software, shaping a brand, launching a
            campaign, or producing a summit.
          </p>
        </div>

        {/* Scroll-Scrubbed Progress Track */}
        <div className="hidden lg:block relative h-[2px] w-full bg-white/10 mb-8 overflow-hidden">
          <div
            ref={progressLineRef}
            className="absolute inset-0 bg-white origin-left"
          />
        </div>

        {/* 5 Process Steps */}
        <div className="process-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {PROCESS_STEPS.map((step, idx) => {
            const active = idx === selectedStep;
            return (
              <motion.button
                key={step.index}
                type="button"
                onClick={() => setSelectedStep(idx)}
                initial={{ opacity: 0, y: 28, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.985 }}
                className={`text-left p-5 rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  active
                    ? 'bg-[#1B1F1E] border-[#B9EF82]/50 shadow-lg shadow-black/20'
                    : 'bg-transparent border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
                }`}
              >
                <div className="font-mono text-xs text-[#B9EF82] tabular-nums mb-3">
                  {step.index}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-white/55 leading-relaxed">{step.summary}</p>
              </motion.button>
            );
          })}
        </div>

        {/* Active Step Checkpoint & Actions */}
        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentStep.index}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="font-mono text-xs text-white/40 mb-1">
                Phase {currentStep.index} · {currentStep.title} Deliverable
              </div>
              <div className="text-base font-medium text-white">
                {currentStep.checkpoint}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenBooking(`Project Discovery (${currentStep.title})`)}
              className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#B9EF82] text-[#151818] text-sm font-semibold hover:bg-[#a9e46d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start a Project</span>
              <span className="w-8 h-8 rounded-full bg-[#151818] text-[#B9EF82] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <a
              href="#team"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#team')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:underline whitespace-nowrap shrink-0"
            >
              <span>Meet the delivery team</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
