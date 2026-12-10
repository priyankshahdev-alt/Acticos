import { forwardRef } from "react";
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  Navigate as RouterNavigate,
} from "react-router-dom";

export const CHEMICAL_BASE = "";

function withBase(to) {
  if (!CHEMICAL_BASE) return to;
  if (typeof to === "string") {
    if (!to.startsWith("/")) return to;
    if (
      to === CHEMICAL_BASE ||
      to.startsWith(`${CHEMICAL_BASE}/`) ||
      to.startsWith(`${CHEMICAL_BASE}?`) ||
      to.startsWith(`${CHEMICAL_BASE}#`)
    ) {
      return to;
    }
    return `${CHEMICAL_BASE}${to === "/" ? "/" : to}`;
  }

  if (to && typeof to === "object" && typeof to.pathname === "string") {
    return { ...to, pathname: withBase(to.pathname) };
  }

  return to;
}

export const Link = forwardRef(function Link({ to, ...props }, ref) {
  return <RouterLink ref={ref} to={withBase(to)} {...props} />;
});

export const NavLink = forwardRef(function NavLink({ to, ...props }, ref) {
  return <RouterNavLink ref={ref} to={withBase(to)} {...props} />;
});

export function Navigate({ to, ...props }) {
  return <RouterNavigate to={withBase(to)} {...props} />;
}

export { useParams, useSearchParams, useLocation, useMatch } from "react-router-dom";
