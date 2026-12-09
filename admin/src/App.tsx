import { AuthProvider, useAuth } from "./lib/auth";
import { Shell } from "./components/Shell";
import { LoginPage } from "./pages/Login";

function AppBody() {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <div className="boot">
        <div className="boot-mark">A</div>
        <p>Loading the admin console…</p>
      </div>
    );
  }

  if (!admin) return <LoginPage />;
  return <Shell />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppBody />
    </AuthProvider>
  );
}
