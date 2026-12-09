import { useCallback, useEffect, useMemo, useState } from "react";

import { apiRequest } from "../lib/api";
import type { Resource } from "../config/projects";
import { DataTable } from "./DataTable";
import { JsonEditor } from "./JsonEditor";

type Props = {
  resource: Resource;
  token: string;
};

function inferColumns(rows: any[]): string[] {
  if (!rows.length) return [];
  const keys = new Set<string>();
  for (const row of rows.slice(0, 25)) {
    if (row && typeof row === "object") {
      Object.keys(row).forEach((key) => {
        if (key !== "passwordHash") keys.add(key);
      });
    }
  }
  return [...keys].slice(0, 7);
}

export function ResourcePage({ resource, token }: Props) {
  const [rows, setRows] = useState<any[]>([]);
  const [raw, setRaw] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editor, setEditor] = useState<{ title: string; value: unknown; mode: "create" | "edit" | "settings"; row?: any } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<any>(resource.path, { token });
      const extracted = resource.extract ? resource.extract(data) : data;
      if (Array.isArray(extracted)) {
        setRows(extracted);
        setRaw(null);
      } else if (extracted && Array.isArray(extracted.items)) {
        setRows(extracted.items);
        setRaw(extracted);
      } else {
        setRows([]);
        setRaw(extracted);
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [resource, token]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const columns = useMemo(() => resource.columns ?? inferColumns(rows), [resource, rows]);

  const save = async (value: unknown) => {
    if (!editor) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (editor.mode === "create") {
        await apiRequest(resource.create?.path ?? resource.path, {
          token,
          method: "POST",
          body: value,
        });
      } else if (editor.mode === "edit") {
        await apiRequest(resource.update!.path(editor.row), {
          token,
          method: resource.update?.method ?? "PUT",
          body: value,
        });
      } else {
        await apiRequest(resource.update!.path({}), {
          token,
          method: resource.update?.method ?? "PUT",
          body: value,
        });
      }
      setEditor(null);
      setToast("Saved.");
      await load();
    } catch (requestError) {
      setSaveError(requestError instanceof Error ? requestError.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: any) => {
    if (!resource.remove) return;
    if (!window.confirm(`Delete ${row?.name ?? row?.title ?? row?.id ?? "this record"}?`)) return;
    try {
      await apiRequest(resource.remove.path(row), { token, method: "DELETE" });
      setToast("Deleted.");
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not delete.");
    }
  };

  if (resource.custom === "settings") {
    return (
      <section className="panel">
        <div className="panel-head">
          <div>
            <h1>{resource.label}</h1>
            {resource.description && <p>{resource.description}</p>}
          </div>
          {resource.update && (
            <button
              className="btn primary"
              onClick={() =>
                setEditor({ title: resource.label, value: raw ?? {}, mode: "settings" })
              }
            >
              Edit settings
            </button>
          )}
        </div>
        {error && <div className="banner error">{error}</div>}
        {raw ? (
          <pre className="json-view">{JSON.stringify(raw, null, 2)}</pre>
        ) : (
          <div className="empty">{loading ? "Loadingâ€¦" : "No settings stored."}</div>
        )}
        {editor && (
          <JsonEditor
            title={editor.title}
            initial={editor.value}
            saving={saving}
            error={saveError}
            onClose={() => setEditor(null)}
            onSave={save}
          />
        )}
        {toast && <div className="toast">{toast}</div>}
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h1>{resource.label}</h1>
          {resource.description && <p>{resource.description}</p>}
        </div>
        {resource.create && (
          <button
            className="btn primary"
            onClick={() =>
              setEditor({
                title: `New ${resource.label}`,
                value: resource.create?.template ?? {},
                mode: "create",
              })
            }
          >
            New
          </button>
        )}
      </div>

      {error && <div className="banner error">{error}</div>}

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        idKey={resource.idKey}
        onEdit={
          resource.update
            ? (row) =>
                setEditor({
                  title: `Edit ${resource.label}`,
                  value: resource.update?.template
                    ? { ...row, ...resource.update.template }
                    : row,
                  mode: "edit",
                  row,
                })
            : undefined
        }
        onDelete={resource.remove ? remove : undefined}
      />

      {editor && (
        <JsonEditor
          title={editor.title}
          initial={editor.value}
          saving={saving}
          error={saveError}
          onClose={() => setEditor(null)}
          onSave={save}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </section>
  );
}

