import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { DivisionItem } from '../data/divisions';

interface DivisionCardProps {
  division: DivisionItem;
  cardIndex: number;
}

export function DivisionCard({ division, cardIndex }: DivisionCardProps) {
  const [imgError, setImgError] = useState(false);
  const isInternal = division.websiteUrl.startsWith('/');

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: cardIndex * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.99 }}
      className={`group relative flex min-h-[460px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#0A0D0B] p-6 shadow-[0_20px_50px_-24px_rgba(10,10,10,0.55)] ring-1 ring-black/10 transition-shadow duration-300 hover:shadow-[0_30px_70px_-28px_rgba(10,10,10,0.6)] sm:p-7 ${division.glowClass}`}
    >
      {!imgError ? (
        <img
          src={division.imageUrl}
          alt={division.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-90 saturate-[0.9] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#131814] via-[#0D110E] to-[#070908]"
        />
      )}

      <div
        aria-hidden="true"
        style={{ backgroundColor: division.washHex }}
        className="absolute inset-0 opacity-[0.13] mix-blend-color transition-opacity duration-300 group-hover:opacity-[0.22]"
      />

      <div
        aria-hidden="true"
        className={`absolute inset-0 ${division.scrimClass} transition-opacity duration-300 group-hover:opacity-90`}
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <img
          src={division.logoUrl}
          alt={division.logoAlt}
          className="h-auto w-[72%] max-w-[210px] object-contain drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
        />

        <span className="whitespace-nowrap font-mono text-[11px] tracking-wider text-white/55 tabular-nums transition-colors duration-200 group-hover:text-white/80">
          {division.index}
        </span>
      </div>

      <div className="relative z-10 mt-auto pt-24 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
        <div
          aria-hidden="true"
          className="mb-4 h-[3px] w-8 rounded-full bg-[#C8FF63] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-14"
        />

        <h2 className="mb-3 text-2xl font-bold leading-[1.15] tracking-tight text-white sm:text-[28px]">
          {division.title}
        </h2>

        <p className="mb-6 line-clamp-3 text-sm leading-relaxed text-white/70 sm:text-[15px]">
          {division.description}
        </p>

        <div className="flex items-center justify-between gap-4">
          <a
            href={division.websiteUrl}
            target={isInternal ? undefined : '_blank'}
            rel={isInternal ? undefined : 'noopener noreferrer'}
            aria-label={`Visit ${division.brandPrefix} ${division.title} website`}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-200 before:absolute before:inset-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050706] ${division.ctaBgClass}`}
          >
            <span>{division.ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>

          <span className="hidden font-mono text-xs text-white/45 tabular-nums transition-colors duration-200 group-hover:text-white/70 xl:inline">
            {division.headlineStat}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
