import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { RealtimeProvider, useLiveQuery } from '@neon/realtime-react';
import type { SealedLiveQuery } from '@neon/realtime/client';
import {
  HERO_STUDIO_IMAGE,
  TEAM_MEMBERS,
  VERTICALS,
  type TeamMember,
  type VerticalItem,
} from '../data/acticosData';
import { getApi } from '../utils/api';
import { realtimeClient } from '../realtime';

export interface CmsServiceRow {
  id?: number | string;
  slug: string;
  indexLabel?: string;
  title: string;
  tagline: string;
  description: string;
  metricValue?: string;
  metricLabel?: string;
  ctaLabel?: string;
  deliverablesJson?: string | null;
  image?: string;
}

export interface CmsTeamRow {
  id?: number | string;
  name: string;
  role: string;
  department: string;
  bio: string;
  photo?: string;
  sortOrder?: number;
}

export interface CmsImageRow {
  id: number | string;
  slotKey: string;
  title: string;
  category: string;
  imageUrl: string;
  altText?: string;
}

export interface CmsSeoRow {
  pageKey: string;
  title: string;
  description: string;
  keywords?: string;
}

export interface CmsSettingRow {
  key: string;
  value: string;
}

export interface ContactSettings {
  companyName: string;
  email: string;
  phone: string;
  phoneHours: string;
  whatsapp: string;
  address1Label: string;
  address1: string;
  address2Label: string;
  address2: string;
  address3Label: string;
  address3: string;
}

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  companyName: 'Acticos International Pvt Ltd',
  email: 'sales@acticosinfotech.com',
  phone: '+91 99303 44130',
  phoneHours: 'Mon – Fri, 10:00 – 19:00 IST',
  whatsapp: '+91 99303 44130',
  address1Label: 'Corporate Headquarters',
  address1:
    'Gokuldas Khimji Bunglow, 1st Floor, Opp Lata Hotel, Jethava Nagar, Kandivali West, Mumbai – 400067, Maharashtra, India',
  address2Label: 'Regional Office',
  address2:
    '1708, One World, S.V. Road, Near N.M. High School, Malad West, Mumbai – 400064',
  address3Label: 'Operations & Administration',
  address3:
    '410, Sanjar Enclave, Opp PVR Milap Theatre, Kandivali West, Mumbai – 400067, Maharashtra, India',
};

export interface CmsSnapshot {
  team: CmsTeamRow[];
  services: CmsServiceRow[];
  images: CmsImageRow[];
  seo: CmsSeoRow[];
  settings?: CmsSettingRow[];
}

interface CmsValue {
  ready: boolean;
  version: number;
  services: VerticalItem[];
  team: TeamMember[];
  images: CmsImageRow[];
  seo: CmsSeoRow[];
  settings: CmsSettingRow[];
  contact: ContactSettings;
  heroImage: string;
  imageForSlot: (slot: string) => string;
  refresh: () => Promise<void>;
}

const EMPTY: CmsSnapshot = { team: [], services: [], images: [], seo: [], settings: [] };

const CmsContext = createContext<CmsValue | null>(null);

function parseDeliverables(json?: string | null): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function toVertical(raw: CmsServiceRow, fallback?: VerticalItem): VerticalItem {
  const deliverables = parseDeliverables(raw.deliverablesJson);

  if (fallback) {
    return {
      ...fallback,
      index: raw.indexLabel || fallback.index,
      title: raw.title || fallback.title,
      tagline: raw.tagline || fallback.tagline,
      description: raw.description || fallback.description,
      metricValue: raw.metricValue || fallback.metricValue,
      metricLabel: raw.metricLabel || fallback.metricLabel,
      ctaLabel: raw.ctaLabel || fallback.ctaLabel,
      image: raw.image || fallback.image,
      deliverables: deliverables.length ? deliverables : fallback.deliverables,
    };
  }

  const items = deliverables.length
    ? deliverables
    : ['Custom scope built around your goals'];

  return {
    id: raw.slug,
    index: raw.indexLabel || '00',
    title: raw.title || raw.slug,
    shortTitle: raw.title || raw.slug,
    tagline: raw.tagline || '',
    description: raw.description || '',
    image: raw.image || VERTICALS[0].image,
    imageAlt: raw.title || raw.slug,
    ctaLabel: raw.ctaLabel || `Discuss ${raw.title || raw.slug}`,
    metricValue: raw.metricValue || 'Custom',
    metricLabel: raw.metricLabel || 'Scoped to your business',
    deliverables: items,
    heroSummary: raw.description || '',
    groups: [
      {
        id: 'service-tracks',
        label: 'Service Tracks',
        tagline: 'Scoped to your business during discovery.',
        items,
      },
    ],
    stack: [],
    caseStudy: {
      client: 'Client engagement',
      challenge: 'Defined with your team during discovery.',
      solution: 'A tailored delivery plan built around your goals.',
      resultMetric: '—',
      resultLabel: 'Outcome tracked after launch',
    },
  };
}

function mergeServices(rows: CmsServiceRow[]): VerticalItem[] {
  const map = new Map(VERTICALS.map((vertical) => [vertical.id, vertical]));

  for (const row of rows) {
    map.set(row.slug, toVertical(row, map.get(row.slug)));
  }

  return [...map.values()].sort(
    (a, b) => (parseInt(a.index, 10) || 0) - (parseInt(b.index, 10) || 0)
  );
}

function mergeTeam(rows: CmsTeamRow[], images: CmsImageRow[]): TeamMember[] {
  const source = rows.length ? rows : TEAM_MEMBERS;
  const photoBySlot = new Map(images.map((image) => [image.slotKey, image.imageUrl]));

  return source.map((member) => {
    const slot = `team-${slugify(member.name)}`;
    return {
      name: member.name,
      role: member.role,
      department: member.department as TeamMember['department'],
      bio: member.bio,
      photo:
        photoBySlot.get(slot) ||
        member.photo ||
        (member as TeamMember).photo ||
        '',
      initials: member.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      focus: (member as TeamMember).focus,
    };
  });
}

function mergeSettings(rows: CmsSettingRow[] = []): ContactSettings {
  const map = new Map(rows.map((row) => [row.key, row.value]));
  const merged = { ...DEFAULT_CONTACT_SETTINGS };
  (Object.keys(DEFAULT_CONTACT_SETTINGS) as (keyof ContactSettings)[]).forEach((key) => {
    const value = map.get(key);
    if (typeof value === 'string' && value.trim()) {
      merged[key] = value;
    }
  });
  return merged;
}

function mergeCms(snapshot: CmsSnapshot): CmsValue {
  const services = mergeServices(snapshot.services || []);
  const team = mergeTeam(snapshot.team || [], snapshot.images || []);
  const images = snapshot.images || [];

  return {
    ready: true,
    version: 0,
    services,
    team,
    images,
    seo: snapshot.seo || [],
    settings: snapshot.settings || [],
    contact: mergeSettings(snapshot.settings || []),
    heroImage:
      images.find((image) => image.slotKey === 'hero-studio')?.imageUrl ||
      HERO_STUDIO_IMAGE,
    imageForSlot: (slot: string) =>
      images.find((image) => image.slotKey === slot)?.imageUrl || '',
    refresh: async () => {},
  };
}

interface RevisionRow {
  id: number | string;
  entity: string;
  created_at: string | Date;
}

function RevisionRows({
  sealed,
  refreshQuery,
  onRevision,
}: {
  sealed: SealedLiveQuery<RevisionRow>;
  refreshQuery: () => Promise<SealedLiveQuery<RevisionRow>>;
  onRevision: () => void;
}) {
  const { data } = useLiveQuery(sealed, { refreshQuery });
  const lastRevision = useRef<number | string | null>(null);

  useEffect(() => {
    if (!data || data.length === 0) return;
    const latest = data[0].id;
    if (lastRevision.current === latest) return;
    const isFirst = lastRevision.current === null;
    lastRevision.current = latest;
    if (!isFirst) onRevision();
  }, [data, onRevision]);

  return null;
}

function CmsLiveSync({ onRevision }: { onRevision: () => void }) {
  const [sealed, setSealed] = useState<SealedLiveQuery<RevisionRow> | null>(null);

  const fetchSealed = useCallback(async () => {
    const res = await getApi<SealedLiveQuery<RevisionRow>>('/public/live/cms');
    if (!res.data) throw new Error('No CMS revision query returned.');
    return res.data;
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchSealed().then(
      (query) => {
        if (!cancelled) setSealed(query);
      },
      () => {
        // Polling fallback is unnecessary: the initial CMS fetch already ran.
        if (!cancelled) setSealed(null);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [fetchSealed]);

  if (!sealed) return null;

  return (
    <RevisionRows
      sealed={sealed}
      refreshQuery={fetchSealed}
      onRevision={onRevision}
    />
  );
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<CmsSnapshot>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [version, setVersion] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const res = await getApi<CmsSnapshot>('/public/cms');
      if (res.data) {
        setSnapshot({
          team: res.data.team || [],
          services: res.data.services || [],
          images: res.data.images || [],
          seo: res.data.seo || [],
          settings: res.data.settings || [],
        });
        setVersion((current) => current + 1);
      }
    } catch (err) {
      console.error('[CMS] Could not load content:', err);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const merged = useMemo(() => mergeCms(snapshot), [snapshot]);

  const value: CmsValue = useMemo(
    () => ({
      ...merged,
      ready: loaded,
      version,
      refresh,
    }),
    [merged, loaded, version, refresh]
  );

  return (
    <CmsContext.Provider value={value}>
      {realtimeClient ? (
        <RealtimeProvider client={realtimeClient}>
          {children}
          <CmsLiveSync onRevision={refresh} />
        </RealtimeProvider>
      ) : (
        children
      )}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsValue {
  const context = useContext(CmsContext);
  if (!context) {
    throw new Error('useCms must be used inside <CmsProvider>.');
  }
  return context;
}
