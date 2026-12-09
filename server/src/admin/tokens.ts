import { SignJWT, jwtVerify } from "jose";

import { env } from "../env.js";

export const ADMIN_ISSUER = "acticos-admin";
export const ADMIN_AUDIENCE = "acticos-admin";

export type ProjectKey = "infotech" | "international" | "sports";
export const PROJECT_KEYS: ProjectKey[] = ["infotech", "international", "sports"];

export type AdminPrincipal = {
  id: string;
  email: string;
  name: string;
  role: string;
  projects: ProjectKey[];
};

function secretKey(): Uint8Array {
  if (!env.admin.jwtSecret || env.admin.jwtSecret.length < 16) {
    throw new Error("ADMIN_JWT_SECRET must be set to at least 16 characters.");
  }
  return new TextEncoder().encode(env.admin.jwtSecret);
}

export async function signAdminToken(principal: AdminPrincipal): Promise<string> {
  return new SignJWT({
    email: principal.email,
    name: principal.name,
    role: principal.role,
    projects: principal.projects,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(principal.id)
    .setIssuer(ADMIN_ISSUER)
    .setAudience(ADMIN_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(env.admin.jwtExpiresIn)
    .sign(secretKey());
}

export async function verifyAdminToken(token: string): Promise<AdminPrincipal | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
      issuer: ADMIN_ISSUER,
      audience: ADMIN_AUDIENCE,
    });
    const projects = Array.isArray(payload.projects)
      ? (payload.projects as string[]).filter((project): project is ProjectKey =>
          PROJECT_KEYS.includes(project as ProjectKey),
        )
      : [];
    return {
      id: String(payload.sub ?? ""),
      email: String(payload.email ?? ""),
      name: String(payload.name ?? ""),
      role: String(payload.role ?? "ADMIN"),
      projects,
    };
  } catch {
    return null;
  }
}

export function principalHasProject(principal: AdminPrincipal | null, project: ProjectKey): boolean {
  return Boolean(principal && principal.projects.includes(project));
}

export function bearerToken(header: string | undefined | null): string | null {
  if (!header) return null;
  const value = header.trim();
  if (!value.toLowerCase().startsWith("bearer ")) return null;
  return value.slice(7).trim() || null;
}
