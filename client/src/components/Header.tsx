import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onGetInTouch: () => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFA]';

export function Header({ activeSection, onNavigate, onGetInTouch }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-[#FAFAFA]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:gap-8 sm:px-8 md:h-[76px]">
        <a
          href="#home"
          aria-label="Acticos International home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className={`inline-flex shrink-0 items-center rounded-md px-1 py-1 ${FOCUS_RING}`}
        >
          <img
            src="/assets/logos/logo.png"
            alt="Acticos International Pvt Ltd"
            className="h-10 w-auto sm:h-12"
          />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative rounded py-1.5 transition-colors duration-150 whitespace-nowrap ${FOCUS_RING} ${
                  isActive ? 'text-[#0A0A0A]' : 'text-neutral-500 hover:text-[#0A0A0A]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0.5 left-0 right-0 h-[2px] origin-left rounded-full bg-[#C8FF63] transition-transform duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onGetInTouch();
            }}
            className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#C8FF63] px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-[#0A0A0A] transition-all duration-150 hover:brightness-95 active:scale-[0.98] sm:px-5 sm:text-sm ${FOCUS_RING}`}
          >
            <span>Get in Touch</span>
            <ArrowUpRight className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#0A0A0A] transition-colors hover:bg-neutral-100 md:hidden ${FOCUS_RING}`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-neutral-200 bg-white px-4 py-4 md:hidden"
        >
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`block rounded-xl px-3 py-3 text-base font-medium transition-colors ${FOCUS_RING} ${
                    isActive
                      ? 'bg-[#C8FF63] text-[#0A0A0A]'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-[#0A0A0A]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
