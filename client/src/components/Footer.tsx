import { DIVISIONS } from '../data/divisions';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFA]';

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative border-t border-neutral-200 bg-[#FAFAFA] py-12 sm:py-16">
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 h-px w-24 bg-[#C8FF63]"
      />

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <a
              href="#home"
              aria-label="Acticos International home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className={`inline-flex items-center rounded-md ${FOCUS_RING}`}
            >
              <img
                src="/assets/logos/logo.png"
                alt="Acticos International Pvt Ltd"
                className="h-12 w-auto"
              />
            </a>
            <p className="mt-4 text-sm leading-relaxed text-neutral-500">
              Multi-vertical enterprise uniting Sports &amp; Events, Infotech digital engineering,
              and International specialty chemical supply.
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              Mumbai / India / Global delivery
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm sm:gap-16">
            <div>
              <p className="mb-4 font-semibold text-[#0A0A0A]">Divisions</p>
              <ul className="space-y-3 text-neutral-500">
                {DIVISIONS.map((division) => {
                  const isInternal = division.websiteUrl.startsWith('/');
                  return (
                    <li key={division.id}>
                      <a
                        href={division.websiteUrl}
                        target={isInternal ? undefined : '_blank'}
                        rel={isInternal ? undefined : 'noopener noreferrer'}
                        className={`rounded transition-colors hover:text-[#C8FF63] ${FOCUS_RING}`}
                      >
                        {division.brandPrefix} {division.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <p className="mb-4 font-semibold text-[#0A0A0A]">Navigation</p>
              <ul className="space-y-3 text-neutral-500">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'about', label: 'About' },
                  { id: 'contact', label: 'Contact' },
                ].map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.id);
                      }}
                      className={`rounded transition-colors hover:text-[#C8FF63] ${FOCUS_RING}`}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          <p>&copy; {new Date().getFullYear()} Acticos Group. All rights reserved.</p>
          <p>
            Sports &amp; Events / Infotech / International
          </p>
        </div>
      </div>
    </footer>
  );
}
