import { useCallback, useEffect, useState } from "react";

import { apiRequest } from "../lib/api";
import { DataTable } from "../components/DataTable";

type Overview = {
  counts: Record<string, number>;
  bookings: any[];
  contacts: any[];
  careers: any[];
  team: any[];
  services: any[];
  images: any[];
  seo: any[];
  settings: Record<string, string>;
};

const TABS: Array<{ key: keyof Overview; label: string; columns: string[]; deletable?: string }> = [
  { key: "bookings", label: "Demo bookings", columns: ["id", "fullName", "workEmail", "focusArea", "preferredDate", "createdAt"], deletable: "bookings" },
  { key: "contacts", label: "Contact inquiries", columns: ["id", "fullName", "email", "service", "message", "createdAt"], deletable: "contacts" },
  { key: "careers", label: "Career applications", columns: ["id", "fullName", "email", "role", "portfolioUrl", "createdAt"], deletable: "careers" },
  { key: "team", label: "Team", columns: ["id", "name", "role", "department", "sortOrder"] },
  { key: "services", label: "Services", columns: ["slug", "title", "tagline", "metricValue", "ctaLabel"] },
  { key: "images", label: "Images", columns: ["id", "slotKey", "title", "category", "imageUrl"] },
  { key: "seo", label: "SEO", columns: ["pageKey", "title", "description", "keywords"] },
];

export function InfotechOverview({ token }: { token: string }) {
  const [data, setData] = useState<Overview | null>(null);
  const [tab, setTab] = useState<keyof Overview>("bookings");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await apiRequest<Overview>("/api/infotech/admin/overview", { token }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load the overview.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (path: string, id: string) => {
    if (!window.confirm("Delete this submission?")) return;
    try {
      await apiRequest(`${path}/${id}`, { token, method: "DELETE" });
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not delete.");
    }
  };

  const active = TABS.find((item) => item.key === tab)!;

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h1>Infotech overview</h1>
          <p>Submissions, team, services, images, SEO and contact settings.</p>
        </div>
        <button className="btn ghost" onClick={() => void load()} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <div className="banner error">{error}</div>}

      {data && (
        <div className="stat-grid">
          {Object.entries(data.counts).map(([key, value]) => (
            <div className="stat-card" key={key}>
              <span>{key}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      )}

      <div className="tabs">
        {TABS.map((item) => (
          <button
            key={item.key}
            className={`tab ${tab === item.key ? "active" : ""}`}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "settings" ? (
        <pre className="json-view">{JSON.stringify(data?.settings ?? {}, null, 2)}</pre>
      ) : (
        <DataTable
          columns={active.columns}
          rows={((data?.[active.key] as any[]) ?? [])}
          loading={loading}
          idKey="id"
          onDelete={
            active.deletable
              ? (row) => void remove(`/api/infotech/admin/${active.deletable}`, String(row.id))
              : undefined
          }
        />
      )}
    </section>
  );
}
