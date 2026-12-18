import { BrowserRouter } from "react-router-dom";
import ChemicalApp from "@chemical/App";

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
