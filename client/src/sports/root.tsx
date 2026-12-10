import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-800.css";

import { BrowserRouter } from "react-router-dom";
import App from "@sports/App";
import { AuthProvider } from "@sports/lib/auth";

export default function SportsRoot() {
  return (
    <BrowserRouter basename="/sports-events">
      <div className="sports-root min-h-screen">
        <AuthProvider>
          <App />
        </AuthProvider>
      </div>
    </BrowserRouter>
  );
}
