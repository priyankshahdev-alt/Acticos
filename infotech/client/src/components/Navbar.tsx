import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronDown,
  Cloud,
  Code2,
  Database,
  Globe,
  Layers,
  Mail,
  Megaphone,
  Menu,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  X,
} from 'lucide-react';
import { PageRoute } from '../data/acticosData';
import { useCms } from '../cms/CmsProvider';
import acticosLogo from '../assets/images/acticos-logo.png';
import acticosLogoLight from '../assets/images/acticos-logo-light.png';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenBooking: (presetTopic?: string) => void;
  dark?: boolean;
}

const PLATFORM_ICONS = [
  Megaphone,
  Sparkles,
  Database,
  Code2,
  Cloud,
  Video,
  Layers,
  Globe,
  Users,
];

export default function Navbar({
  currentRoute,
  onNavigate,
  onOpenBooking,
  dark = true,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'platform' | 'company' | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const { services } = useCms();

  const platformItems = services.map((service, index) => ({
    id: service.id,
    title: service.title,
    subtitle: service.tagline,
    icon: PLATFORM_ICONS[index % PLATFORM_ICONS.length],
  }));

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const navigateTo = (route: PageRoute) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigate(route);
  };

  const shell = dark
    ? {
        header: scrolled
          ? 'bg-[#151818]/92 backdrop-blur-md border-white/10'
          : 'bg-[#151818]/80 backdrop-blur-sm border-transparent',
        nav: 'text-white/70',
        triggerIdle: 'hover:text-white',
        triggerActive: 'bg-white/10 text-white',
        panel: 'bg-[#1B1F1E] border-white/10 shadow-2xl shadow-black/50',
        panelLabel: 'text-white/40',
        itemIdle: 'hover:bg-white/[0.06]',
        itemActive: 'bg-white/[0.08]',
        itemTitle: 'text-white',
        itemSubtitle: 'text-white/55',
        iconIdle: 'bg-white/[0.06] text-[#B9EF82]',
        iconActive: 'bg-[#B9EF82] text-[#151818]',
        mobileShell: 'bg-[#151818] border-white/10',
        mobileText: 'text-white/80 hover:text-[#B9EF82]',
        divider: 'border-white/10',
        focus: 'focus-visible:outline-[#B9EF82]',
      }
    : {
        header: scrolled
          ? 'bg-[#F7F7F4]/95 backdrop-blur-md border-slate-900/10'
          : 'bg-[#F7F7F4]/88 backdrop-blur-sm border-transparent',
        nav: 'text-slate-700',
        triggerIdle: 'hover:text-[#0B0F17]',
        triggerActive: 'bg-slate-900/8 text-[#0B0F17]',
        panel: 'bg-white border-slate-900/10 shadow-xl',
        panelLabel: 'text-slate-400',
        itemIdle: 'hover:bg-[#F7F7F4]',
        itemActive: 'bg-[#F7F7F4]',
        itemTitle: 'text-[#0B0F17]',
        itemSubtitle: 'text-slate-500',
        iconIdle: 'bg-[#F3F3EE] text-[#0B0F17]',
        iconActive: 'bg-[#B8F135] text-[#0B0F17]',
        mobileShell: 'bg-[#F7F7F4] border-slate-900/10',
        mobileText: 'text-[#0B0F17] hover:text-[#529d44]',
        divider: 'border-slate-900/10',
        focus: 'focus-visible:outline-[#B8F135]',
      };

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 border-b ${shell.header}`}
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Acticos brand logo */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo({ type: 'home' });
          }}
          className={`shrink-0 flex items-center rounded-md ${shell.focus} focus-visible:outline-2 focus-visible:outline-offset-4`}
          aria-label="Acticos Infotech LLP home"
        >
          {dark ? (
            <img
              src={acticosLogoLight}
              alt="Acticos Infotech LLP"
              className="h-14 sm:h-16 w-auto max-w-[260px] object-contain object-left"
            />
          ) : (
            <img
              src={acticosLogo}
              alt="Acticos Infotech LLP"
              className="h-14 sm:h-16 w-auto max-w-[260px] object-contain object-left"
            />
          )}
        </a>

        {/* Zone 2: Clean single-line nav links with Platform & Company dropdown menus */}
        <nav
          className={`hidden md:flex items-center gap-6 text-sm font-medium relative ${shell.nav}`}
          aria-label="Primary"
        >
          {/* Platform Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'platform'}
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'platform' ? null : 'platform'))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${shell.focus} focus-visible:outline-2 focus-visible:outline-offset-2 ${
                openDropdown === 'platform' || currentRoute.type === 'vertical'
                  ? shell.triggerActive
                  : shell.triggerIdle
              }`}
            >
              <span>Platform</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'platform' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'platform' && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.985 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className={`fixed left-1/2 top-20 -translate-x-1/2 mt-2 w-[min(720px,calc(100vw-2rem))] rounded-2xl border p-4 grid grid-cols-2 gap-1 z-50 ${shell.panel}`}
                  role="menu"
                >
                  {platformItems.map((item) => {
                    const Icon = item.icon;
                    const active =
                      currentRoute.type === 'vertical' && currentRoute.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => navigateTo({ type: 'vertical', id: item.id })}
                        className={`flex items-start gap-3.5 p-3 rounded-xl transition-colors text-left cursor-pointer group ${
                          active ? shell.itemActive : shell.itemIdle
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            active
                              ? shell.iconActive
                              : `${shell.iconIdle} group-hover:bg-[#B9EF82] group-hover:text-[#151818]`
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className={`text-sm font-semibold leading-snug ${shell.itemTitle}`}>
                            {item.title}
                          </div>
                          <div
                            className={`text-xs leading-relaxed mt-1 ${shell.itemSubtitle}`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Company Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'company'}
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'company' ? null : 'company'))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${shell.focus} focus-visible:outline-2 focus-visible:outline-offset-2 ${
                openDropdown === 'company' || currentRoute.type === 'company'
                  ? shell.triggerActive
                  : shell.triggerIdle
              }`}
            >
              <span>Company</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'company' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'company' && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.985 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className={`fixed left-1/2 top-20 -translate-x-1/2 mt-2 w-[min(560px,calc(100vw-2rem))] rounded-2xl border p-6 grid grid-cols-2 gap-6 z-50 ${shell.panel}`}
                  role="menu"
                >
                  <div>
                    <div
                      className={`font-mono text-[11px] uppercase tracking-wider mb-3 px-2 ${shell.panelLabel}`}
                    >
                      About
                    </div>
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigateTo({ type: 'company', id: 'about' })}
                        className={`w-full flex items-start gap-3.5 p-2 rounded-xl transition-colors text-left cursor-pointer group ${shell.itemIdle}`}
                      >
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${shell.iconIdle} group-hover:bg-[#B9EF82] group-hover:text-[#151818]`}
                        >
                          <Building2 className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-sm font-semibold ${shell.itemTitle}`}>
                            About Us
                          </div>
                          <div
                            className={`text-xs leading-snug mt-0.5 ${shell.itemSubtitle}`}
                          >
                            Learn more about our company, mission, and vision
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigateTo({ type: 'company', id: 'certificates' })}
                        className={`w-full flex items-start gap-3.5 p-2 rounded-xl transition-colors text-left cursor-pointer group ${shell.itemIdle}`}
                      >
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${shell.iconIdle} group-hover:bg-[#B9EF82] group-hover:text-[#151818]`}
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-sm font-semibold ${shell.itemTitle}`}>
                            Certificates
                          </div>
                          <div
                            className={`text-xs leading-snug mt-0.5 ${shell.itemSubtitle}`}
                          >
                            Explore our certifications, compliance, and recognitions
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigateTo({ type: 'company', id: 'contact' })}
                        className={`w-full flex items-start gap-3.5 p-2 rounded-xl transition-colors text-left cursor-pointer group ${shell.itemIdle}`}
                      >
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${shell.iconIdle} group-hover:bg-[#B9EF82] group-hover:text-[#151818]`}
                        >
                          <Mail className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-sm font-semibold ${shell.itemTitle}`}>
                            Contact Us
                          </div>
                          <div
                            className={`text-xs leading-snug mt-0.5 ${shell.itemSubtitle}`}
                          >
                            Get in touch with our team for support and inquiries
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <div
                      className={`font-mono text-[11px] uppercase tracking-wider mb-3 px-2 ${shell.panelLabel}`}
                    >
                      People
                    </div>
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigateTo({ type: 'company', id: 'team' })}
                        className={`w-full flex items-start gap-3.5 p-2 rounded-xl transition-colors text-left cursor-pointer group ${shell.itemIdle}`}
                      >
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${shell.iconIdle} group-hover:bg-[#B9EF82] group-hover:text-[#151818]`}
                        >
                          <Users className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-sm font-semibold ${shell.itemTitle}`}>
                            Team
                          </div>
                          <div
                            className={`text-xs leading-snug mt-0.5 ${shell.itemSubtitle}`}
                          >
                            Meet the leadership and people behind our success
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigateTo({ type: 'company', id: 'careers' })}
                        className={`w-full flex items-start gap-3.5 p-2 rounded-xl transition-colors text-left cursor-pointer group ${shell.itemIdle}`}
                      >
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${shell.iconIdle} group-hover:bg-[#B9EF82] group-hover:text-[#151818]`}
                        >
                          <Briefcase className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-sm font-semibold ${shell.itemTitle}`}>
                            Careers
                          </div>
                          <div
                            className={`text-xs leading-snug mt-0.5 ${shell.itemSubtitle}`}
                          >
                            Join our growing team and build your future with us
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => navigateTo({ type: 'newsroom' })}
            className={`px-3 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${shell.focus} focus-visible:outline-2 focus-visible:outline-offset-2 ${
              currentRoute.type === 'newsroom' ? shell.triggerActive : shell.triggerIdle
            }`}
          >
            Newsroom
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              setMobileOpen(false);
              onOpenBooking('Platform Demo');
            }}
            className={`hidden sm:inline-flex items-center gap-2.5 pl-5 pr-2 py-1.5 text-sm font-semibold rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${shell.focus} focus-visible:outline-2 focus-visible:outline-offset-2 ${
              dark
                ? 'bg-[#B9EF82] text-[#151818] hover:bg-[#a9e46d]'
                : currentRoute.type === 'demo'
                  ? 'bg-[#B8F135] text-white'
                  : 'text-white bg-[#0B0F17] hover:bg-slate-800'
            }`}
          >
            <span>Book a Demo</span>
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                dark ? 'bg-[#151818] text-[#B9EF82]' : 'bg-[#B8F135] text-[#0B0F17]'
              }`}
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border transition-colors cursor-pointer ${
              dark
                ? 'border-white/15 text-white hover:bg-white/5'
                : 'border-slate-900/10 text-[#0B0F17] hover:bg-slate-900/5'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`md:hidden border-t px-6 py-5 space-y-4 max-h-[80vh] overflow-y-auto ${shell.mobileShell}`}
          >
            <div>
              <div
                className={`font-mono text-[11px] uppercase tracking-wider mb-2 ${shell.panelLabel}`}
              >
                Platform
              </div>
              <div className="grid grid-cols-1 gap-1">
                {platformItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo({ type: 'vertical', id: item.id })}
                    className={`py-2.5 text-left text-sm font-medium transition-colors ${shell.mobileText}`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>

            <div className={`pt-3 border-t ${shell.divider}`}>
              <div
                className={`font-mono text-[11px] uppercase tracking-wider mb-2 ${shell.panelLabel}`}
              >
                Company
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigateTo({ type: 'company', id: 'about' })}
                  className={`py-2 text-left text-sm font-medium ${shell.mobileText}`}
                >
                  About Us
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo({ type: 'company', id: 'certificates' })}
                  className={`py-2 text-left text-sm font-medium ${shell.mobileText}`}
                >
                  Certificates
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo({ type: 'company', id: 'team' })}
                  className={`py-2 text-left text-sm font-medium ${shell.mobileText}`}
                >
                  Team
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo({ type: 'company', id: 'careers' })}
                  className={`py-2 text-left text-sm font-medium ${shell.mobileText}`}
                >
                  Careers
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo({ type: 'newsroom' })}
                  className={`py-2 text-left text-sm font-medium ${shell.mobileText}`}
                >
                  Newsroom
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo({ type: 'company', id: 'contact' })}
                  className={`py-2 text-left text-sm font-medium ${shell.mobileText}`}
                >
                  Contact Us
                </button>
              </div>
            </div>

            <div className={`pt-3 border-t ${shell.divider}`}>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking('Platform Demo');
                }}
                className={`w-full py-3 px-5 text-sm font-semibold rounded-full cursor-pointer ${
                  dark
                    ? 'bg-[#B9EF82] text-[#151818]'
                    : 'bg-[#B8F135] text-[#0B0F17]'
                }`}
              >
                Book a Demo
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
