export type ProjectKey = "infotech" | "international" | "sports";

export type Resource = {
  key: string;
  label: string;
  description?: string;
  path: string;
  idKey?: string;
  columns?: string[];
  extract?: (data: any) => any;
  create?: { path?: string; template?: Record<string, unknown> };
  update?: { path: (row: any) => string; method?: "PUT" | "PATCH"; template?: Record<string, unknown> };
  remove?: { path: (row: any) => string };
  custom?: "overview" | "stats" | "settings" | "api";
};

export type Project = {
  key: ProjectKey;
  label: string;
  blurb: string;
  resources: Resource[];
};

const infotechOverview = "/api/infotech/admin/overview";

export const PROJECTS: Project[] = [
  {
    key: "infotech",
    label: "Infotech",
    blurb: "Website CMS, demo bookings, contact and careers.",
    resources: [
      {
        key: "overview",
        label: "Overview",
        description: "Submissions, team, services, images, SEO and contact settings.",
        path: infotechOverview,
        custom: "overview",
      },
      {
        key: "team",
        label: "Team",
        description: "Team members shown on the Infotech site.",
        path: infotechOverview,
        extract: (data) => data.team ?? [],
        idKey: "id",
        columns: ["id", "name", "role", "department", "sortOrder"],
        create: {
          path: "/api/infotech/admin/team",
          template: { name: "", role: "", department: "Management", bio: "", photo: "", sortOrder: 0 },
        },
        update: {
          path: (row) => `/api/infotech/admin/team/${row.id}`,
          method: "PUT",
        },
        remove: { path: (row) => `/api/infotech/admin/team/${row.id}` },
      },
      {
        key: "services",
        label: "Services & verticals",
        description: "Service vertical content used across the Infotech site.",
        path: infotechOverview,
        extract: (data) => data.services ?? [],
        idKey: "slug",
        columns: ["slug", "title", "tagline", "metricValue", "ctaLabel"],
        update: {
          path: (row) => `/api/infotech/admin/services/${row.slug}`,
          method: "PUT",
        },
      },
      {
        key: "images",
        label: "Site images",
        description: "Image slots used by the marketing pages.",
        path: infotechOverview,
        extract: (data) => data.images ?? [],
        idKey: "id",
        columns: ["id", "slotKey", "title", "category", "imageUrl"],
        update: {
          path: (row) => `/api/infotech/admin/images/${row.slotKey}`,
          method: "PUT",
        },
        remove: { path: (row) => `/api/infotech/admin/images/${row.id}` },
      },
      {
        key: "seo",
        label: "SEO",
        description: "Per-page SEO titles and descriptions.",
        path: infotechOverview,
        extract: (data) => data.seo ?? [],
        idKey: "pageKey",
        columns: ["pageKey", "title", "description", "keywords"],
        update: {
          path: (row) => `/api/infotech/admin/seo/${row.pageKey}`,
          method: "PUT",
        },
      },
      {
        key: "settings",
        label: "Contact settings",
        description: "Phone, email and address shown in the footer/contact page.",
        path: infotechOverview,
        extract: (data) =>
          Array.isArray(data.settings)
            ? Object.fromEntries(data.settings.map((row: any) => [row.key, row.value]))
            : data.settings ?? {},
        custom: "settings",
        update: { path: () => "/api/infotech/admin/settings", method: "PUT" },
      },
    ],
  },
  {
    key: "sports",
    label: "Sports",
    blurb: "Tournaments, teams, players, matches, news, fees and users.",
    resources: [
      {
        key: "dashboard",
        label: "Dashboard",
        description: "Counts and recent activity across the sports platform.",
        path: "/api/sports/admin/stats",
        custom: "stats",
      },
      {
        key: "tournaments",
        label: "Tournaments",
        path: "/api/sports/tournaments",
        idKey: "id",
        columns: ["id", "name", "status", "format", "startDate", "category"],
        create: {
          path: "/api/sports/tournaments",
          template: { name: "", startDate: "", endDate: "", format: "T20", status: "upcoming" },
        },
        update: { path: (row) => `/api/sports/tournaments/${row.id}`, method: "PATCH" },
        remove: { path: (row) => `/api/sports/tournaments/${row.id}` },
      },
      {
        key: "teams",
        label: "Teams",
        path: "/api/sports/teams",
        idKey: "id",
        columns: ["id", "name", "shortName", "city", "status"],
        create: { path: "/api/sports/teams", template: { name: "", shortName: "", city: "" } },
        update: { path: (row) => `/api/sports/teams/${row.id}`, method: "PATCH" },
        remove: { path: (row) => `/api/sports/teams/${row.id}` },
      },
      {
        key: "players",
        label: "Players",
        path: "/api/sports/players",
        idKey: "id",
        columns: ["id", "name", "role", "teamName", "status"],
        create: { path: "/api/sports/players", template: { name: "", role: "batter" } },
        update: { path: (row) => `/api/sports/players/${row.id}`, method: "PATCH" },
        remove: { path: (row) => `/api/sports/players/${row.id}` },
      },
      {
        key: "matches",
        label: "Matches",
        path: "/api/sports/matches",
        idKey: "id",
        columns: ["id", "status", "scheduledAt", "homeTeamName", "awayTeamName", "venueName"],
        create: {
          path: "/api/sports/matches",
          template: { scheduledAt: "", status: "upcoming" },
        },
        update: { path: (row) => `/api/sports/matches/${row.id}`, method: "PATCH" },
        remove: { path: (row) => `/api/sports/matches/${row.id}` },
      },
      {
        key: "news",
        label: "News",
        path: "/api/sports/news/admin",
        idKey: "id",
        columns: ["id", "title", "category", "published", "publishedAt"],
        create: {
          path: "/api/sports/news",
          template: { title: "", category: "Announcement", excerpt: "", body: "", published: false },
        },
        update: { path: (row) => `/api/sports/news/${row.id}`, method: "PATCH" },
        remove: { path: (row) => `/api/sports/news/${row.id}` },
      },
      {
        key: "events",
        label: "Events",
        path: "/api/sports/events/admin",
        idKey: "id",
        columns: ["id", "title", "category", "startDate", "location"],
        create: { path: "/api/sports/events", template: { title: "", category: "Event" } },
        update: { path: (row) => `/api/sports/events/${row.id}`, method: "PATCH" },
        remove: { path: (row) => `/api/sports/events/${row.id}` },
      },
      {
        key: "registrations",
        label: "Registrations",
        path: "/api/sports/tournaments/registrations",
        idKey: "id",
        columns: ["id", "tournamentId", "userId", "teamName", "status", "requestedAt"],
        update: {
          path: (row) => `/api/sports/tournaments/${row.tournamentId}/registrations/${row.id}`,
          method: "PATCH",
          template: { status: "approved" },
        },
      },
      {
        key: "fees",
        label: "Fees",
        path: "/api/sports/fees",
        idKey: "id",
        columns: ["id", "tournamentId", "label", "amount", "status"],
        create: {
          path: "/api/sports/fees",
          template: { tournamentId: "", amount: 0, status: "pending", currency: "INR" },
        },
        update: { path: (row) => `/api/sports/fees/${row.id}`, method: "PATCH" },
        remove: { path: (row) => `/api/sports/fees/${row.id}` },
      },
      {
        key: "inquiries",
        label: "Inquiries",
        path: "/api/sports/contact",
        idKey: "id",
        columns: ["id", "name", "email", "subject", "status", "createdAt"],
        update: {
          path: (row) => `/api/sports/contact/${row.id}`,
          method: "PATCH",
          template: { status: "in_progress" },
        },
      },
      {
        key: "media",
        label: "Media",
        path: "/api/sports/media",
        idKey: "id",
        columns: ["id", "name", "category", "url", "createdAt"],
        create: { path: "/api/sports/media", template: { name: "", url: "", category: "general" } },
        remove: { path: (row) => `/api/sports/media/${row.id}` },
      },
      {
        key: "users",
        label: "Users",
        path: "/api/sports/users",
        idKey: "id",
        columns: ["id", "name", "email", "isActive", "roles"],
        update: {
          path: (row) => `/api/sports/users/${row.id}/status`,
          method: "PATCH",
          template: { isActive: false },
        },
      },
      {
        key: "audit",
        label: "Audit log",
        path: "/api/sports/audit-logs?limit=200",
        idKey: "id",
        columns: ["id", "action", "entityType", "entityId", "userName", "createdAt"],
      },
      {
        key: "settings",
        label: "Footer settings",
        path: "/api/sports/settings/footer",
        custom: "settings",
        update: { path: () => "/api/sports/settings/footer", method: "PUT" },
      },
    ],
  },
  {
    key: "international",
    label: "International",
    blurb: "Product catalogue, applications, solutions, documents and enquiries.",
    resources: [
      {
        key: "dashboard",
        label: "Dashboard",
        description: "Catalogue and enquiry totals for the International site.",
        path: "/api/international/admin/stats",
        custom: "stats",
      },
      {
        key: "products",
        label: "Products",
        path: "/api/international/admin/products?pageSize=200",
        extract: (data) => (Array.isArray(data) ? data : data.items ?? []),
        idKey: "id",
        columns: ["id", "name", "code", "status", "categoryId", "updatedAt"],
        create: {
          path: "/api/international/admin/products",
          template: {
            name: "",
            slug: "",
            inci: "",
            status: "DRAFT",
            isSample: false,
            benefits: [],
            functions: [],
            categoryId: "",
          },
        },
        update: { path: (row) => `/api/international/admin/products/${row.id}`, method: "PUT" },
        remove: { path: (row) => `/api/international/admin/products/${row.id}` },
      },
      {
        key: "categories",
        label: "Categories",
        path: "/api/international/admin/categories",
        idKey: "id",
        columns: ["id", "name", "slug", "visual", "sortOrder"],
        create: { path: "/api/international/admin/categories", template: { name: "", slug: "" } },
        update: { path: (row) => `/api/international/admin/categories/${row.id}`, method: "PUT" },
        remove: { path: (row) => `/api/international/admin/categories/${row.id}` },
      },
      {
        key: "applications",
        label: "Applications",
        path: "/api/international/admin/applications",
        idKey: "id",
        columns: ["id", "name", "slug", "imageUrl"],
        create: { path: "/api/international/admin/applications", template: { name: "", slug: "" } },
        update: { path: (row) => `/api/international/admin/applications/${row.id}`, method: "PUT" },
        remove: { path: (row) => `/api/international/admin/applications/${row.id}` },
      },
      {
        key: "solutions",
        label: "Solutions",
        path: "/api/international/admin/solutions",
        idKey: "id",
        columns: ["id", "name", "slug"],
        create: { path: "/api/international/admin/solutions", template: { name: "", slug: "" } },
        update: { path: (row) => `/api/international/admin/solutions/${row.id}`, method: "PUT" },
        remove: { path: (row) => `/api/international/admin/solutions/${row.id}` },
      },
      {
        key: "blog",
        label: "Blog",
        path: "/api/international/admin/blog",
        idKey: "id",
        columns: ["id", "title", "slug", "status", "publishedAt"],
        create: {
          path: "/api/international/admin/blog",
          template: { title: "", slug: "", content: "", status: "DRAFT" },
        },
        update: { path: (row) => `/api/international/admin/blog/${row.id}`, method: "PUT" },
        remove: { path: (row) => `/api/international/admin/blog/${row.id}` },
      },
      {
        key: "documents",
        label: "Documents",
        path: "/api/international/admin/documents",
        idKey: "id",
        columns: ["id", "title", "type", "fileUrl", "productName", "createdAt"],
        remove: { path: (row) => `/api/international/admin/documents/${row.id}` },
      },
      {
        key: "quotes",
        label: "Quote requests",
        path: "/api/international/admin/inbox/quotes",
        idKey: "id",
        columns: ["id", "name", "company", "product", "status", "createdAt"],
        update: {
          path: (row) => `/api/international/admin/inbox/quotes/${row.id}`,
          method: "PATCH",
          template: { status: "IN_PROGRESS" },
        },
      },
      {
        key: "samples",
        label: "Sample requests",
        path: "/api/international/admin/inbox/samples",
        idKey: "id",
        columns: ["id", "name", "company", "product", "status", "createdAt"],
        update: {
          path: (row) => `/api/international/admin/inbox/samples/${row.id}`,
          method: "PATCH",
          template: { status: "IN_PROGRESS" },
        },
      },
      {
        key: "technical",
        label: "Technical enquiries",
        path: "/api/international/admin/inbox/technical",
        idKey: "id",
        columns: ["id", "name", "company", "product", "status", "createdAt"],
        update: {
          path: (row) => `/api/international/admin/inbox/technical/${row.id}`,
          method: "PATCH",
          template: { status: "IN_PROGRESS" },
        },
      },
      {
        key: "contact",
        label: "Contact messages",
        path: "/api/international/admin/inbox/contact",
        idKey: "id",
        columns: ["id", "name", "email", "isRead", "createdAt"],
        update: {
          path: (row) => `/api/international/admin/inbox/contact/${row.id}`,
          method: "PATCH",
          template: {},
        },
      },
    ],
  },
];

