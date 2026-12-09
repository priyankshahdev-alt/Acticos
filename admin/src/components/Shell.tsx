import { useEffect, useMemo, useState } from "react";

import { PROJECTS, type Resource } from "../config/projects";
import { useAuth } from "../lib/auth";
import { ResourcePage } from "../components/ResourcePage";
import { InfotechOverview } from "../pages/InfotechOverview";
import { StatsPage } from "../pages/StatsPage";

export function Shell() {
  const { admin, token, logout } = useAuth();

  const availableProjects = useMemo(
    () => PROJECTS.filter((project) => admin?.projects.includes(project.key)),
    [admin],
  );

  const [projectKey, setProjectKey] = useState(availableProjects[0]?.key ?? "infotech");
  const [resourceKey, setResourceKey] = useState(availableProjects[0]?.resources[0]?.key ?? "overview");

  const project = availableProjects.find((item) => item.key === projectKey) ?? availableProjects[0];
  const resource: Resource | undefined =
    project?.resources.find((item) => item.key === resourceKey) ?? project?.resources[0];

  useEffect(() => {
    if (!project) return;
    if (!project.resources.some((item) => item.key === resourceKey)) {
      setResourceKey(project.resources[0]?.key ?? "");
    }
  }, [project, resourceKey]);

  useEffect(() => {
    if (!availableProjects.some((item) => item.key === projectKey) && availableProjects[0]) {
      setProjectKey(availableProjects[0].key);
    }
  }, [availableProjects, projectKey]);

  if (!token || !admin) return null;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-mark">A</span>
          <div>
            <strong>Acticos Admin</strong>
            <span className="muted">{admin.role.replace("_", " ").toLowerCase()}</span>
          </div>
        </div>

        <nav className="project-nav">
          {availableProjects.map((item) => (
            <button
              key={item.key}
              className={`project-tab ${item.key === project?.key ? "active" : ""}`}
              onClick={() => {
                setProjectKey(item.key);
                setResourceKey(item.resources[0]?.key ?? "");
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="resource-nav">
          {project?.resources.map((item) => (
            <button
              key={item.key}
              className={`resource-tab ${item.key === resource?.key ? "active" : ""}`}
              onClick={() => setResourceKey(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="sidebar-foot">
          <span className="muted">{admin.email}</span>
          <button className="btn tiny" onClick={logout}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="main-head">
          <div>
            <span className="eyebrow">{project?.label}</span>
            <h1 className="main-title">{resource?.label}</h1>
            {project?.blurb && <p className="muted">{project.blurb}</p>}
          </div>
        </div>

        {resource?.custom === "overview" && <InfotechOverview token={token} />}
        {resource?.custom === "stats" && <StatsPage resource={resource} token={token} />}
        {resource && resource.custom !== "overview" && resource.custom !== "stats" && (
          <ResourcePage resource={resource} token={token} />
        )}
      </main>
    </div>
  );
}
