import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { FEATURES } from "./config/features.ts";
import "./index.css";

const ChemicalRoot = lazy(() => import("./chemical/root.jsx"));
const SportsRoot = lazy(() => import("./sports/root.tsx"));
const InfotechRoot = lazy(() => import("./infotech/root.tsx"));

const path = window.location.pathname;

const isSportsPath =
  path === "/sports" ||
  path.startsWith("/sports/") ||
  path === "/sports-events" ||
  path.startsWith("/sports-events/");
const isInfotechPath = path === "/infotech" || path.startsWith("/infotech/");

function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#FAFAFA] px-6 text-center text-[#0A0A0A]">
      <div className="max-w-md">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-neutral-500">
          404
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-600">
          The page you are looking for has moved or does not exist.
        </p>
        <a
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-[#0A0A0A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Back to home
        </a>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<div className="min-h-screen bg-[#fafafa]" />}>
      {isSportsPath ? (
        FEATURES.sports ? (
          <SportsRoot />
        ) : (
          <NotFoundPage />
        )
      ) : isInfotechPath ? (
        FEATURES.infotech ? (
          <InfotechRoot />
        ) : (
          <NotFoundPage />
        )
      ) : FEATURES.chemical ? (
        <ChemicalRoot />
      ) : (
        <NotFoundPage />
      )}
    </Suspense>
  </StrictMode>,
);
