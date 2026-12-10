import { useEffect } from "react";
import { CmsProvider } from "@infotech/cms/CmsProvider";
import App from "@infotech/App";

const FALLBACK_TITLE = "Acticos Infotech — Technology, Creativity & Digital Growth";
const FALLBACK_DESCRIPTION =
  "Acticos Infotech LLP brings together software engineering, creative direction, AI-powered communication, and digital growth into one connected partner.";

export default function InfotechRoot() {
  useEffect(() => {
    if (!document.title || document.title.includes("Acticos Group")) {
      document.title = FALLBACK_TITLE;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", FALLBACK_DESCRIPTION);
    }
  }, []);

  return (
    <div className="infotech-root min-h-screen">
      <CmsProvider>
        <App />
      </CmsProvider>
    </div>
  );
}
