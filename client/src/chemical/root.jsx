import { BrowserRouter } from "react-router-dom";
import ChemicalApp from "@chemical/App";

export default function ChemicalRoot() {
  return (
    <BrowserRouter basename="/chemical">
      <div className="chemical-root min-h-screen bg-white">
        <ChemicalApp />
      </div>
    </BrowserRouter>
  );
}
