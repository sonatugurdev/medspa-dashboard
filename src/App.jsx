import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { AuthContext } from "./lib/auth";
import { supabase } from "./lib/supabaseClient";

function navigate(to) {
  if (window.location.pathname !== to) window.history.pushState({}, "", to);
}

export default function App() {
  // undefined = still checking for an existing session, null = signed out
  const [session, setSession] = useState(undefined);
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);

    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  // Keep the URL in sync with auth state: no session -> /login, session -> away from /login.
  useEffect(() => {
    if (session === undefined) return;
    if (session && path === "/login") { navigate("/"); setPath("/"); }
    else if (!session && path !== "/login") { navigate("/login"); setPath("/login"); }
  }, [session, path]);

  const logout = async () => {
    await supabase.auth.signOut();
  };

  if (session === undefined) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
        <div style={{ width: 18, height: 18, border: "2px solid var(--border)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ token: session?.access_token || "", logout }}>
      {session ? <Dashboard onUnauth={logout} /> : <Login />}
    </AuthContext.Provider>
  );
}
