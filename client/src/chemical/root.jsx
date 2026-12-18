import { BrowserRouter } from "react-router-dom";
import ChemicalApp from "@chemical/App";

// Admin always lives at /admin/login (never under /chemical/admin).
if (window.location.pathname.startsWith("/chemical/admin")) {
  const next =
    window.location.pathname.replace(/^\/chemical/, "") +
    window.location.search +
    window.location.hash;
  window.history.replaceState(null, "", next);
}

const path = window.location.pathname;
const basename =
  path === "/chemical" || path.startsWith("/chemical/") ? "/chemical" : "/";

export default function ChemicalRoot() {
  return (
    <BrowserRouter basename={basename}>
      <div className="chemical-root min-h-screen bg-white">
        <ChemicalApp />
      </div>
    </BrowserRouter>
  );
}
