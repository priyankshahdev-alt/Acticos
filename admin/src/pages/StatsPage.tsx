import { useEffect, useState } from "react";

import { apiRequest } from "../lib/api";
import type { Resource } from "../config/projects";

export function StatsPage({ resource, token }: { resource: Resource; token: string }) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiRequest<any>(resource.path, { token })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Could not load stats.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [resource.path, token]);

  const numbers: Array<[string, number]> = [];
  if (data && typeof data === "object") {
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === "number") numbers.push([key, value]);
      if (value && typeof value === "object" && !Array.isArray(value)) {
        for (const [nestedKey, nestedValue] of Object.entries(value as Record<string, unknown>)) {
          if (typeof nestedValue === "number") numbers.push([`${key}.${nestedKey}`, nestedValue]);
        }
      }
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h1>{resource.label}</h1>
          {resource.description && <p>{resource.description}</p>}
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}

      {loading ? (
        <div className="empty">Loading…</div>
      ) : (
        <>
          <div className="stat-grid">
            {numbers.map(([key, value]) => (
              <div className="stat-card" key={key}>
                <span>{key}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <pre className="json-view">{JSON.stringify(data, null, 2)}</pre>
        </>
      )}
    </section>
  );
}
