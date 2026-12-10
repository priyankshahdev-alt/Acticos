import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const ChemicalRoot = lazy(() => import("./chemical/root.jsx"));
const SportsRoot = lazy(() => import("./sports/root.tsx"));
const InfotechRoot = lazy(() => import("./infotech/root.tsx"));

const path = window.location.pathname;
const isChemical = path === "/chemical" || path.startsWith("/chemical/");
const isSports = path === "/sports-events" || path.startsWith("/sports-events/");
const isInfotech = path === "/infotech" || path.startsWith("/infotech/");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<div className="min-h-screen bg-[#fafafa]" />}>
      {isChemical ? (
        <ChemicalRoot />
      ) : isSports ? (
        <SportsRoot />
      ) : isInfotech ? (
        <InfotechRoot />
      ) : (
        <App />
      )}
    </Suspense>
  </StrictMode>,
);
