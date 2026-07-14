import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { AuthContext, apiClient } from "./lib/auth";
import { supabase } from "./lib/supabaseClient";

function navigate(to) {
  if (window.location.pathname !== to) window.history.pushState({}, "", to);
}

function Spinner() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
      <div style={{ width: 18, height: 18, border: "2px solid var(--border)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );
}

export default function App() {
  // undefined = still checking for an existing session, null = signed out
  const [session, setSession] = useState(undefined);
  // undefined = not fetched yet, null = fetch failed
  const [profile, setProfile] = useState(undefined);
  const [profileError, setProfileError] = useState("");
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

  const logout = async () => {
    await supabase.auth.signOut();
  };

  // Resolve which practice this user belongs to. The backend is the single
  // source of truth (it already maps supabase_user_id -> practice_id to
  // authorize every request), so we fetch it once per sign-in rather than
  // hardcoding a practice per deployment.
  useEffect(() => {
    if (!session) {
      setProfile(undefined);
      setProfileError("");
      return;
    }
    let cancelled = false;
    setProfileError("");
    apiClient(session.access_token).get("/api/dashboard/me")
      .then(data => { if (!cancelled) setProfile(data); })
      .catch(e => {
        if (cancelled) return;
        if (e.message === "UNAUTHORIZED") logout();
        else setProfileError("We couldn't load your practice. Please try signing in again.");
      });
    return () => { cancelled = true; };
  }, [session?.user?.id]);

  // Keep the URL in sync with auth state: no session -> /login, session -> away from /login.
  useEffect(() => {
    if (session === undefined) return;
    if (session && path === "/login") { navigate("/"); setPath("/"); }
    else if (!session && path !== "/login") { navigate("/login"); setPath("/login"); }
  }, [session, path]);

  if (session === undefined || (session && profile === undefined && !profileError)) {
    return <Spinner />;
  }

  if (session && profileError) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--bg)" }}>
        <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{profileError}</p>
        <button onClick={logout} style={{
          padding: "8px 16px", borderRadius: 8, border: "1px solid var(--border)",
          background: "transparent", color: "var(--text-secondary)", cursor: "pointer", fontSize: 13,
        }}>Sign out</button>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{
      token: session?.access_token || "",
      practiceSlug: profile?.practice_slug || "",
      logout,
    }}>
      {session ? <Dashboard onUnauth={logout} /> : <Login />}
    </AuthContext.Provider>
  );
}
