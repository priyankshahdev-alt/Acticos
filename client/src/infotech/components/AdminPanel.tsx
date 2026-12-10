import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Edit3,
  Globe,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import acticosLogo from '../assets/images/acticos-logo.png';
import LiveActivityFeed from './LiveActivityFeed';
import { HERO_STUDIO_IMAGE, VERTICALS } from '../data/acticosData';
import {
  DEFAULT_CONTACT_SETTINGS,
  type ContactSettings,
} from '../cms/CmsProvider';
import {
  deleteApi,
  getApi,
  postApi,
  putApi,
  uploadImageToStorage,
} from '../utils/api';

type AdminTab = 'overview' | 'submissions' | 'team' | 'services' | 'images' | 'seo' | 'contact';
type SubmissionFilter = 'all' | 'bookings' | 'contacts' | 'careers';

interface DemoBooking {
  id: number;
  focusArea: string;
  preferredDate: string;
  preferredTime: string;
  fullName: string;
  workEmail: string;
  company: string;
  phone: string;
  teamScope: string;
  notes: string;
  createdAt: string;
}

interface ContactInquiry {
  id: number;
  fullName: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  message: string;
  createdAt: string;
}

interface CareerApp {
  id: number;
  role: string;
  fullName: string;
  email: string;
  portfolioUrl: string;
  createdAt: string;
}

interface TeamMemberRow {
  id?: number;
  name: string;
  role: string;
  department: string;
  bio: string;
  photo: string;
  sortOrder?: number;
  isStatic?: boolean;
}

interface ServiceRow {
  slug: string;
  indexLabel: string;
  title: string;
  tagline: string;
  description: string;
  metricValue: string;
  metricLabel: string;
  ctaLabel: string;
  deliverablesJson?: string;
  deliverablesText?: string;
  image?: string;
}

interface SeoRow {
  pageKey: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  keywords: string;
}

interface SiteImageRow {
  id: number;
  slotKey: string;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
}

interface SettingRow {
  key: string;
  value: string;
}

interface OverviewData {
  counts: {
    bookings: number;
    contacts: number;
    careers: number;
    team: number;
    services: number;
    seo: number;
    images?: number;
  };
  bookings: DemoBooking[];
  contacts: ContactInquiry[];
  careers: CareerApp[];
  team: TeamMemberRow[];
  services: ServiceRow[];
  seo: SeoRow[];
  images?: SiteImageRow[];
  settings?: SettingRow[];
}

const DEFAULT_SEO_PAGES: SeoRow[] = [
  {
    pageKey: 'home',
    title: 'Acticos Infotech LLP — Technology, Creativity & Digital Growth',
    description:
      'Acticos Infotech LLP brings together software engineering, creative direction, AI-powered communication, and digital growth into one connected partner.',
    ogTitle: 'Acticos Infotech LLP — Technology, Creativity & Digital Growth',
    ogDescription:
      'Software engineering, brand design, AI customer communication, and performance marketing.',
    keywords: 'Acticos Infotech, CPaaS, Unified Inbox, Supportix, VoiceX, Software Development',
  },
  {
    pageKey: 'about',
    title: 'About Acticos Infotech LLP — Our Mission & Team',
    description: 'Learn about Acticos Infotech LLP, our leadership, and our connected verticals.',
    ogTitle: 'About Acticos Infotech LLP',
    ogDescription: 'One connected partner for technology, creativity, and growth.',
    keywords: 'About Acticos, Leadership, Mumbai Tech Agency',
  },
  {
    pageKey: 'contact',
    title: 'Contact Acticos Infotech LLP',
    description: 'Get in touch with Acticos Infotech LLP for software, creative, or AI communication projects.',
    ogTitle: 'Contact Acticos Infotech LLP',
    ogDescription: 'Start a conversation with our solutions desk.',
    keywords: 'Contact Acticos, Project Inquiry, Mumbai',
  },
  {
    pageKey: 'book-a-demo',
    title: 'Book a Live Demo — Acticos Infotech LLP',
    description: 'Schedule a 30-minute live walkthrough of Unified Inbox, Supportix, VoiceX, or custom verticals.',
    ogTitle: 'Book a Live Demo — Acticos Infotech LLP',
    ogDescription: 'See Acticos in live operation.',
    keywords: 'Book Demo, Unified Inbox Demo, Supportix Demo',
  },
];

export default function AdminPanel() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('acticos_admin_token')
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [submissionFilter, setSubmissionFilter] = useState<SubmissionFilter>('all');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [data, setData] = useState<OverviewData | null>(null);

  // Team form (Add or Edit)
  const [editingTeamId, setEditingTeamId] = useState<number | null>(null);
  const [teamForm, setTeamForm] = useState({
    name: '',
    role: '',
    department: 'Development',
    bio: '',
    photo: '',
  });

  // Services state (Existing + Add New)
  const [selectedServiceSlug, setSelectedServiceSlug] = useState('digital-marketing');
  const [addingNewService, setAddingNewService] = useState(false);
  const [serviceForm, setServiceForm] = useState<ServiceRow>({
    slug: 'digital-marketing',
    indexLabel: '01',
    title: '',
    tagline: '',
    description: '',
    metricValue: '',
    metricLabel: '',
    ctaLabel: '',
  });

  // SEO state
  const [selectedSeoKey, setSelectedSeoKey] = useState('home');
  const [seoForm, setSeoForm] = useState<SeoRow>(DEFAULT_SEO_PAGES[0]);

  // Images state
  const [imageForm, setImageForm] = useState({
    slotKey: 'hero-studio',
    title: '',
    category: 'Hero',
    imageUrl: '',
    altText: '',
  });

  // Contact & footer settings
  const [contactForm, setContactForm] = useState<ContactSettings>(DEFAULT_CONTACT_SETTINGS);

  const fetchOverview = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      setLoading(true);
      const res = await getApi<OverviewData>('/admin/overview', activeToken);
      if (res.data) {
        setData(res.data);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load admin data.';
      if (msg.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('acticos_admin_token');
        setToken(null);
      }
      setStatusMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOverview(token);
    }
  }, [token]);

  // Merge static verticals with DB services
  const allServices: ServiceRow[] = (() => {
    const map = new Map<string, ServiceRow>();
    VERTICALS.forEach((v) => {
      map.set(v.id, {
        slug: v.id,
        indexLabel: v.index,
        title: v.title,
        tagline: v.tagline,
        description: v.description,
        metricValue: v.metricValue,
        metricLabel: v.metricLabel,
        ctaLabel: v.ctaLabel,
        image: v.image,
        deliverablesJson: JSON.stringify(v.deliverables),
      });
    });
    (data?.services || []).forEach((s) => {
      map.set(s.slug, s);
    });
    return Array.from(map.values());
  })();

  useEffect(() => {
    if (addingNewService) return;
    const match = allServices.find((s) => s.slug === selectedServiceSlug) ?? allServices[0];
    if (match) {
      let tracks: string[] = [];
      try {
        const parsed = match.deliverablesJson ? JSON.parse(match.deliverablesJson) : [];
        tracks = Array.isArray(parsed) ? parsed : [];
      } catch {
        tracks = [];
      }
      setServiceForm({ ...match, deliverablesText: tracks.join('\n') });
    }
  }, [selectedServiceSlug, data?.services, addingNewService]);

  useEffect(() => {
    const dbMatch = data?.seo.find((s) => s.pageKey === selectedSeoKey);
    const fallback =
      DEFAULT_SEO_PAGES.find((p) => p.pageKey === selectedSeoKey) ??
      DEFAULT_SEO_PAGES[0];
    setSeoForm(dbMatch || fallback);
  }, [selectedSeoKey, data?.seo]);

  useEffect(() => {
    const rows = data?.settings || [];
    if (!rows.length) return;
    const merged = { ...DEFAULT_CONTACT_SETTINGS };
    (Object.keys(merged) as (keyof ContactSettings)[]).forEach((key) => {
      const match = rows.find((row) => row.key === key);
      if (match?.value?.trim()) merged[key] = match.value;
    });
    setContactForm(merged);
  }, [data?.settings]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      setLoggingIn(true);
      const res = await postApi('/admin/login', { email, password });
      if (res.token) {
        localStorage.setItem('acticos_admin_token', res.token);
        setToken(res.token);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('acticos_admin_token');
    setToken(null);
    setData(null);
  };

  const notify = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3500);
  };

  if (!token) {
    return (
      <section className="min-h-screen bg-[#F7F7F4] flex flex-col items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl bg-white border border-slate-900/10 p-6 sm:p-8 shadow-sm"
        >
          <img src={acticosLogo} alt="Acticos" className="h-8 w-auto mb-6" />
          <div className="font-mono text-xs uppercase tracking-wider text-[#529d44] mb-1">
            Admin Control Desk
          </div>
          <h1 className="text-2xl font-bold text-[#529d44] mb-1">Sign In</h1>
          <p className="text-sm text-slate-700 mb-6">
            Manage submissions, team members, services, and SEO settings.
          </p>

          {authError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm focus:outline-none focus:border-[#B8F135]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm focus:outline-none focus:border-[#B8F135]"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-full bg-[#0B0F17] text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {loggingIn ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <a href="/" className="text-xs text-slate-500 hover:text-[#0B0F17]">
              ← Back to Acticos Website
            </a>
          </div>
        </motion.div>
      </section>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'submissions', label: 'Submissions', icon: Inbox },
    { id: 'team', label: 'Team Members', icon: Users },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'seo', label: 'SEO Optimization', icon: Globe },
    { id: 'contact', label: 'Contact & Footer', icon: Phone },
  ];

  const q = search.trim().toLowerCase();
  const filteredBookings = (data?.bookings || []).filter(
    (b) =>
      !q ||
      b.fullName.toLowerCase().includes(q) ||
      b.workEmail.toLowerCase().includes(q) ||
      b.focusArea.toLowerCase().includes(q)
  );
  const filteredContacts = (data?.contacts || []).filter(
    (c) =>
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.message.toLowerCase().includes(q)
  );
  const filteredCareers = (data?.careers || []).filter(
    (c) =>
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q)
  );

  const totalSubmissions =
    (data?.counts.bookings ?? 0) +
    (data?.counts.contacts ?? 0) +
    (data?.counts.careers ?? 0);

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#0B0F17] flex flex-col">
      {/* Dedicated Admin Header (No Public Navbar) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-900/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={acticosLogo} alt="Acticos" className="h-7 w-auto" />
            <span className="hidden sm:inline-block text-xs font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0B0F17] text-[#529d44]">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 text-xs font-semibold hover:bg-slate-50"
            >
              <span>View Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => fetchOverview()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0B0F17] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 md:py-8 flex-1">
        {statusMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-[#0B0F17] text-white text-xs font-medium flex items-center justify-between">
            <span>{statusMsg}</span>
            <button type="button" onClick={() => setStatusMsg(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Mobile Horizontal Tabs */}
        <div className="lg:hidden mb-5 flex items-center gap-2 overflow-x-auto pb-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B0F17] text-white'
                    : 'bg-white border border-slate-900/10 text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 rounded-2xl bg-white border border-slate-900/10 p-3 space-y-1 sticky top-24">
            <div className="px-3 py-2 mb-2 border-b border-slate-900/10">
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#529d44]">
                Control Center
              </div>
              <div className="text-sm font-bold text-[#0B0F17] mt-0.5">
                Acticos Operations
              </div>
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B0F17] text-white font-semibold'
                      : 'text-slate-600 hover:bg-[#F7F7F4] hover:text-[#0B0F17]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'submissions' && (
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                        active ? 'bg-[#B8F135] text-[#0B0F17]' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {totalSubmissions}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 space-y-6">
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Demo Bookings',
                      val: data?.counts.bookings ?? 0,
                      onClick: () => {
                        setTab('submissions');
                        setSubmissionFilter('bookings');
                      },
                    },
                    {
                      label: 'Contacts & Briefs',
                      val: data?.counts.contacts ?? 0,
                      onClick: () => {
                        setTab('submissions');
                        setSubmissionFilter('contacts');
                      },
                    },
                    {
                      label: 'Career Apps',
                      val: data?.counts.careers ?? 0,
                      onClick: () => {
                        setTab('submissions');
                        setSubmissionFilter('careers');
                      },
                    },
                    {
                      label: 'Services',
                      val: allServices.length,
                      onClick: () => setTab('services'),
                    },
                  ].map((kpi) => (
                    <button
                      key={kpi.label}
                      type="button"
                      onClick={kpi.onClick}
                      className="p-5 rounded-2xl bg-white border border-slate-900/10 text-left hover:border-slate-900/25 transition-colors cursor-pointer"
                    >
                      <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#0B0F17]">
                        {kpi.val}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{kpi.label}</div>
                    </button>
                  ))}
                </div>

                {token && <LiveActivityFeed token={token} />}
              </div>
            )}

            {/* UNIFIED SUBMISSIONS TAB */}
            {tab === 'submissions' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'all', label: `All (${totalSubmissions})` },
                        { id: 'bookings', label: `Demo Bookings (${data?.counts.bookings ?? 0})` },
                        { id: 'contacts', label: `Contacts & Briefs (${data?.counts.contacts ?? 0})` },
                        { id: 'careers', label: `Careers (${data?.counts.careers ?? 0})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSubmissionFilter(f.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          submissionFilter === f.id
                            ? 'bg-[#0B0F17] text-white'
                            : 'bg-white border border-slate-900/10 text-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative sm:w-64">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search submissions..."
                      className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-slate-900/10 text-xs focus:outline-none focus:border-[#B8F135]"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {(submissionFilter === 'all' || submissionFilter === 'bookings') &&
                    filteredBookings.map((b) => (
                      <div
                        key={`booking-${b.id}`}
                        className="p-5 rounded-2xl bg-white border border-slate-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#B8F135]/35 text-[#0B0F17]">
                              Demo
                            </span>
                            <span className="font-bold text-sm">{b.fullName}</span>
                            <span className="text-xs text-slate-500">· {b.focusArea}</span>
                          </div>
                          <div className="text-xs text-slate-700">
                            {b.workEmail} {b.phone ? `· ${b.phone}` : ''}{' '}
                            {b.company ? `· ${b.company}` : ''}
                          </div>
                          {(b.preferredDate || b.preferredTime) && (
                            <div className="text-xs font-mono text-[#529d44]">
                              {b.preferredDate} {b.preferredTime}
                            </div>
                          )}
                          {b.notes && <p className="text-xs text-slate-500 pt-1">{b.notes}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteApi(`/admin/bookings/${b.id}`, token);
                            notify('Booking deleted.');
                            fetchOverview();
                          }}
                          className="self-start sm:self-center p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Delete booking"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                  {(submissionFilter === 'all' || submissionFilter === 'contacts') &&
                    filteredContacts.map((c) => (
                      <div
                        key={`contact-${c.id}`}
                        className="p-5 rounded-2xl bg-white border border-slate-900/10 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded-full bg-blue-50 text-[#529d44]">
                              Contact
                            </span>
                            <span className="font-bold text-sm">{c.fullName}</span>
                            {c.service && (
                              <span className="text-xs text-slate-500">· {c.service}</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-700">
                            {c.email} {c.phone ? `· ${c.phone}` : ''}
                          </div>
                          <p className="text-sm text-slate-700 pt-1">{c.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteApi(`/admin/contacts/${c.id}`, token);
                            notify('Inquiry deleted.');
                            fetchOverview();
                          }}
                          className="self-start p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Delete inquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                  {(submissionFilter === 'all' || submissionFilter === 'careers') &&
                    filteredCareers.map((app) => (
                      <div
                        key={`career-${app.id}`}
                        className="p-5 rounded-2xl bg-white border border-slate-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-800">
                              Career
                            </span>
                            <span className="font-bold text-sm">{app.fullName}</span>
                            <span className="text-xs text-[#529d44]">· {app.role}</span>
                          </div>
                          <div className="text-xs text-slate-700">{app.email}</div>
                          {app.portfolioUrl && (
                            <a
                              href={app.portfolioUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-xs text-[#529d44] hover:underline"
                            >
                              {app.portfolioUrl}
                            </a>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteApi(`/admin/careers/${app.id}`, token);
                            notify('Application deleted.');
                            fetchOverview();
                          }}
                          className="self-start sm:self-center p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Delete application"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                  {totalSubmissions === 0 && (
                    <div className="p-8 rounded-2xl bg-white border border-slate-900/10 text-center text-sm text-slate-500">
                      No submissions yet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TEAM MEMBERS TAB */}
            {tab === 'team' && (
              <div className="space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (editingTeamId) {
                      await putApi(`/admin/team/${editingTeamId}`, teamForm, token);
                      notify('Team member updated.');
                      setEditingTeamId(null);
                    } else {
                      await postApi('/admin/team', teamForm, token);
                      notify('Team member added.');
                    }
                    setTeamForm({
                      name: '',
                      role: '',
                      department: 'Development',
                      bio: '',
                      photo: '',
                    });
                    fetchOverview();
                  }}
                  className="p-6 rounded-2xl bg-white border border-slate-900/10 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-base">
                      <Plus className="w-4 h-4 text-[#529d44]" />
                      <span>{editingTeamId ? 'Edit Team Member' : 'Add New Team Member'}</span>
                    </div>
                    {editingTeamId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTeamId(null);
                          setTeamForm({
                            name: '',
                            role: '',
                            department: 'Development',
                            bio: '',
                            photo: '',
                          });
                        }}
                        className="text-xs text-slate-500 hover:text-[#0B0F17] cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={teamForm.name}
                      onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Role *"
                      value={teamForm.role}
                      onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <select
                      value={teamForm.department}
                      onChange={(e) =>
                        setTeamForm({ ...teamForm, department: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    >
                      <option value="Management">Management</option>
                      <option value="Development">Development</option>
                      <option value="Creative">Creative</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Digital">Digital</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <input
                      type="text"
                      placeholder="Photo URL or upload file on right (optional)"
                      value={teamForm.photo}
                      onChange={(e) => setTeamForm({ ...teamForm, photo: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <div className="flex items-center gap-3">
                      {teamForm.photo && (
                        <img
                          src={teamForm.photo}
                          alt="Team preview"
                          className="w-10 h-10 rounded-full object-cover border border-white/15 shrink-0"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            if (!token) throw new Error('Admin session required.');
                            const url = await uploadImageToStorage(file, token);
                            setTeamForm((prev) => ({ ...prev, photo: url }));
                          } catch {
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                setTeamForm((prev) => ({
                                  ...prev,
                                  photo: reader.result as string,
                                }));
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#0B0F17] file:text-white hover:file:bg-slate-800 cursor-pointer"
                      />
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Short bio *"
                    value={teamForm.bio}
                    onChange={(e) => setTeamForm({ ...teamForm, bio: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm resize-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#0B0F17] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    {editingTeamId ? 'Update Member' : 'Add Member'}
                  </button>
                </form>

                {/* Team Members from Database */}
                <div className="space-y-3">
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-500">
                    Team Members ({data?.team.length ?? 0})
                  </div>
                  {(data?.team || []).map((m) => (
                    <div
                      key={`db-team-${m.id}`}
                      className="p-5 rounded-2xl bg-white border border-slate-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {m.photo ? (
                          <img
                            src={m.photo}
                            alt={m.name}
                            className="w-11 h-11 rounded-full object-cover border border-white/10 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-slate-100 text-[#529d44] font-bold text-xs flex items-center justify-center shrink-0">
                            {m.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">
                            {m.name}{' '}
                            <span className="font-normal text-slate-500">
                              · {m.role} ({m.department})
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 mt-0.5 line-clamp-2">{m.bio}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTeamId(m.id ?? null);
                            setTeamForm({
                              name: m.name,
                              role: m.role,
                              department: m.department,
                              bio: m.bio,
                              photo: m.photo || '',
                            });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F7F4] text-xs font-semibold text-[#0B0F17] hover:bg-[#a8e223] cursor-pointer"
                          aria-label="Edit team member"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!m.id) return;
                            try {
                              await deleteApi(`/admin/team/${m.id}`, token);
                              notify('Team member removed.');
                              fetchOverview();
                            } catch (err) {
                              notify(err instanceof Error ? err.message : 'Delete failed.');
                            }
                          }}
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Remove team member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SERVICES TAB */}
            {tab === 'services' && (
              <div className="p-6 rounded-2xl bg-white border border-slate-900/10 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {allServices.map((s) => (
                      <button
                        key={s.slug}
                        type="button"
                        onClick={() => {
                          setAddingNewService(false);
                          setSelectedServiceSlug(s.slug);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          !addingNewService && selectedServiceSlug === s.slug
                            ? 'bg-[#0B0F17] text-white'
                            : 'bg-[#F7F7F4] text-slate-700'
                        }`}
                      >
                        {s.title}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAddingNewService(true);
                      setServiceForm({
                        slug: '',
                        indexLabel: `0${allServices.length + 1}`,
                        title: '',
                        tagline: '',
                        description: '',
                        metricValue: '',
                        metricLabel: '',
                        ctaLabel: 'Explore Service',
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B8F135] text-[#0B0F17] text-xs font-semibold hover:bg-[#a8e223] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Service</span>
                  </button>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const slug =
                      serviceForm.slug.trim() ||
                      serviceForm.title
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/(^-|-$)/g, '');
                    await putApi(
                      `/admin/services/${slug}`,
                      {
                        indexLabel: serviceForm.indexLabel || '01',
                        title: serviceForm.title,
                        tagline: serviceForm.tagline,
                        description: serviceForm.description,
                        metricValue: serviceForm.metricValue,
                        metricLabel: serviceForm.metricLabel,
                        ctaLabel: serviceForm.ctaLabel,
                        image: serviceForm.image || '',
                        deliverables: (serviceForm.deliverablesText || '')
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean),
                      },
                      token
                    );
                    setAddingNewService(false);
                    setSelectedServiceSlug(slug);
                    notify(`Saved "${serviceForm.title}" — live on website.`);
                    fetchOverview();
                  }}
                  className="space-y-4"
                >
                  {addingNewService && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          URL Slug (e.g. cloud-devops)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="cloud-devops"
                          value={serviceForm.slug}
                          onChange={(e) =>
                            setServiceForm({ ...serviceForm, slug: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Index Label (e.g. 05)
                        </label>
                        <input
                          type="text"
                          value={serviceForm.indexLabel}
                          onChange={(e) =>
                            setServiceForm({ ...serviceForm, indexLabel: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.title}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, title: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tagline
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.tagline}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, tagline: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={serviceForm.description}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, description: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tracks shown on the service page (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={serviceForm.deliverablesText || ''}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          deliverablesText: e.target.value,
                        })
                      }
                      placeholder={'Corporate Website\nE-commerce Website\nWebsite Redesign'}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Metric Value (e.g. 99.95%)"
                      value={serviceForm.metricValue}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, metricValue: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Metric Label"
                      value={serviceForm.metricLabel}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, metricLabel: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="CTA Label"
                      value={serviceForm.ctaLabel}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, ctaLabel: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#B8F135] text-[#0B0F17] text-xs font-semibold hover:bg-[#a8e223] cursor-pointer"
                  >
                    {addingNewService ? 'Create Service' : 'Save Service Changes'}
                  </button>
                </form>
              </div>
            )}

            {/* IMAGES TAB */}
            {tab === 'images' && (
              <div className="space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const key = imageForm.slotKey
                      .trim()
                      .toLowerCase()
                      .replace(/[^a-z0-9-]+/g, '-');
                    await putApi(
                      `/admin/images/${key}`,
                      {
                        title: imageForm.title,
                        category: imageForm.category,
                        imageUrl: imageForm.imageUrl,
                        altText: imageForm.altText,
                      },
                      token
                    );
                    notify(`Image "${imageForm.title}" saved.`);
                    setImageForm({
                      slotKey: '',
                      title: '',
                      category: 'General',
                      imageUrl: '',
                      altText: '',
                    });
                    fetchOverview();
                  }}
                  className="p-6 rounded-2xl bg-white border border-slate-900/10 space-y-4"
                >
                  <div className="flex items-center gap-2 font-bold text-base">
                    <ImageIcon className="w-4 h-4 text-[#529d44]" />
                    <span>Add or Update Website Image</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Slot Key (e.g. hero-studio) *"
                      value={imageForm.slotKey}
                      onChange={(e) =>
                        setImageForm({ ...imageForm, slotKey: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Image Title *"
                      value={imageForm.title}
                      onChange={(e) =>
                        setImageForm({ ...imageForm, title: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <select
                      value={imageForm.category}
                      onChange={(e) =>
                        setImageForm({ ...imageForm, category: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    >
                      <option value="Hero">Hero</option>
                      <option value="Verticals">Verticals</option>
                      <option value="Team">Team</option>
                      <option value="General">General</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <input
                      type="text"
                      required
                      placeholder="Image URL or upload file on right *"
                      value={imageForm.imageUrl}
                      onChange={(e) =>
                        setImageForm({ ...imageForm, imageUrl: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          if (!token) throw new Error('Admin session required.');
                          const url = await uploadImageToStorage(file, token);
                          setImageForm((prev) => ({
                            ...prev,
                            imageUrl: url,
                            title: prev.title || file.name,
                          }));
                        } catch {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setImageForm((prev) => ({
                                ...prev,
                                imageUrl: reader.result as string,
                                title: prev.title || file.name,
                              }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#0B0F17] file:text-white hover:file:bg-slate-800 cursor-pointer"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Alt Text (for SEO & accessibility)"
                    value={imageForm.altText}
                    onChange={(e) =>
                      setImageForm({ ...imageForm, altText: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                  />

                  {imageForm.imageUrl && (
                    <div className="p-3 rounded-xl bg-[#F7F7F4] border border-slate-900/10 flex items-center gap-4">
                      <img
                        src={imageForm.imageUrl}
                        alt="Preview"
                        className="w-24 h-16 object-cover rounded-lg border border-white/10"
                      />
                      <div className="text-xs text-slate-700">
                        <div className="font-semibold text-[#0B0F17]">Live Preview</div>
                        <div className="font-mono text-[11px]">{imageForm.slotKey}</div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#B8F135] text-[#0B0F17] text-xs font-semibold hover:bg-[#a8e223] cursor-pointer"
                  >
                    Save Image
                  </button>
                </form>

                <div className="space-y-3">
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-500">
                    All Website Images &amp; Locations
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(() => {
                      const defaults = [
                        {
                          slotKey: 'hero-studio',
                          title: 'Hero Studio Backdrop',
                          category: 'Hero',
                          location: 'Home → Hero Console Background',
                          imageUrl: HERO_STUDIO_IMAGE,
                          altText: 'Acticos Studio',
                          dbId: undefined as number | undefined,
                        },
                        ...VERTICALS.map((v) => ({
                          slotKey: `vertical-${v.id}`,
                          title: v.title,
                          category: 'Verticals',
                          location: `Home → Verticals (${v.title})`,
                          imageUrl: v.image,
                          altText: v.imageAlt,
                          dbId: undefined as number | undefined,
                        })),
                        ...(data?.team || []).filter((m) => Boolean(m.photo)).map((m) => ({
                          slotKey: `team-${m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                          title: `${m.name} (${m.role})`,
                          category: 'Team',
                          location: `Team Grid → ${m.department}`,
                          imageUrl: m.photo as string,
                          altText: `${m.name} — ${m.role}`,
                          dbId: undefined as number | undefined,
                        })),
                      ];

                      const mergedMap = new Map(defaults.map((d) => [d.slotKey, d]));
                      (data?.images || []).forEach((dbImg) => {
                        const prev = mergedMap.get(dbImg.slotKey);
                        mergedMap.set(dbImg.slotKey, {
                          slotKey: dbImg.slotKey,
                          title: dbImg.title,
                          category: dbImg.category,
                          location: prev?.location || `Custom Slot (${dbImg.category})`,
                          imageUrl: dbImg.imageUrl,
                          altText: dbImg.altText || dbImg.title,
                          dbId: dbImg.id,
                        });
                      });

                      return Array.from(mergedMap.values()).map((img) => (
                        <div
                          key={img.slotKey}
                          className="rounded-2xl bg-white border border-slate-900/10 overflow-hidden flex flex-col shadow-xs hover:shadow-md transition-shadow"
                        >
                          <div className="aspect-video bg-slate-100 overflow-hidden relative">
                            <img
                              src={img.imageUrl}
                              alt={img.altText || img.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2.5 left-2.5 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#080B12]/80 text-white backdrop-blur-xs">
                              {img.category}
                            </span>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div>
                              <div className="font-bold text-sm truncate">{img.title}</div>
                              <div className="text-[11px] text-[#529d44] font-medium mt-0.5 truncate">
                                {img.location}
                              </div>
                              <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                                {img.slotKey}
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-white/10">
                              <button
                                type="button"
                                onClick={() => {
                                  setImageForm({
                                    slotKey: img.slotKey,
                                    title: img.title,
                                    category: img.category,
                                    imageUrl: img.imageUrl,
                                    altText: img.altText || '',
                                  });
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0F17] hover:text-[#0B0F17] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit / Replace</span>
                              </button>
                              {img.dbId && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await deleteApi(`/admin/images/${img.dbId}`, token);
                                    notify('Custom image removed.');
                                    fetchOverview();
                                  }}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                  aria-label="Delete image"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* SEO TAB */}
            {tab === 'seo' && (
              <div className="p-6 rounded-2xl bg-white border border-slate-900/10 space-y-5">
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_SEO_PAGES.map((p) => (
                    <button
                      key={p.pageKey}
                      type="button"
                      onClick={() => setSelectedSeoKey(p.pageKey)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase cursor-pointer ${
                        selectedSeoKey === p.pageKey
                          ? 'bg-[#0B0F17] text-white'
                          : 'bg-[#F7F7F4] text-slate-700'
                      }`}
                    >
                      {p.pageKey}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await putApi(
                      `/admin/seo/${seoForm.pageKey}`,
                      {
                        title: seoForm.title,
                        description: seoForm.description,
                        ogTitle: seoForm.ogTitle,
                        ogDescription: seoForm.ogDescription,
                        keywords: seoForm.keywords,
                      },
                      token
                    );
                    notify(`SEO settings saved for "${seoForm.pageKey}".`);
                    fetchOverview();
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Page Title (&lt;title&gt;)
                    </label>
                    <input
                      type="text"
                      required
                      value={seoForm.title}
                      onChange={(e) => setSeoForm({ ...seoForm, title: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Meta Description
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={seoForm.description}
                      onChange={(e) =>
                        setSeoForm({ ...seoForm, description: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={seoForm.keywords}
                      onChange={(e) =>
                        setSeoForm({ ...seoForm, keywords: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#B8F135] text-[#0B0F17] text-xs font-semibold hover:bg-[#a8e223] cursor-pointer"
                  >
                    Save SEO Settings
                  </button>
                </form>
              </div>
            )}
            {tab === 'contact' && (
              <div className="p-6 rounded-2xl bg-white border border-slate-900/10 space-y-5">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#529d44] mb-1">
                    Website Contact Details
                  </div>
                  <h2 className="text-lg font-bold text-[#0B0F17]">
                    Footer, Contact Page &amp; Demo Page
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Changes saved here update the contact block above the footer, the
                    contact page, and the Book a Demo page instantly.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await putApi('/admin/settings', { settings: contactForm }, token);
                      notify('Contact & footer details updated across the website.');
                      fetchOverview();
                    } catch (err) {
                      setStatusMsg(
                        err instanceof Error ? err.message : 'Could not save settings.'
                      );
                    }
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.companyName}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, companyName: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, email: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactForm.phone}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, phone: e.target.value })
                        }
                        placeholder="+91 99303 44130"
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        value={contactForm.whatsapp}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, whatsapp: e.target.value })
                        }
                        placeholder="+91 99303 44130"
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Calling Hours
                      </label>
                      <input
                        type="text"
                        value={contactForm.phoneHours}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, phoneHours: e.target.value })
                        }
                        placeholder="Mon – Fri, 10:00 – 19:00 IST"
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-900/10 space-y-4">
                    <div className="text-xs font-mono uppercase tracking-widest text-[#529d44]">
                      Office Addresses
                    </div>

                    {([1, 2, 3] as const).map((n) => {
                      const labelKey = `address${n}Label` as keyof ContactSettings;
                      const valueKey = `address${n}` as keyof ContactSettings;
                      return (
                        <div key={n} className="space-y-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Address {n} Label
                            </label>
                            <input
                              type="text"
                              value={contactForm[labelKey]}
                              onChange={(e) =>
                                setContactForm({
                                  ...contactForm,
                                  [labelKey]: e.target.value,
                                })
                              }
                              placeholder={
                                n === 1
                                  ? 'Corporate Headquarters'
                                  : n === 2
                                    ? 'Regional Office'
                                    : 'Operations & Administration'
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Address {n}
                            </label>
                            <textarea
                              rows={2}
                              value={contactForm[valueKey]}
                              onChange={(e) =>
                                setContactForm({
                                  ...contactForm,
                                  [valueKey]: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#F7F7F4] border border-slate-900/12 text-sm resize-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#B8F135] text-[#0B0F17] text-xs font-semibold hover:bg-[#a8e223] cursor-pointer"
                  >
                    Save Contact &amp; Footer Details
                  </button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
