import { useState, useEffect, lazy, Suspense } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { AuthContext, apiClient } from "./lib/auth";
import { supabase } from "./lib/supabaseClient";
import { isV2Allowlisted, isV2DemoUser, readPreferV1, showcaseProfileFor, writePreferV1 } from "./v2/allowlist";

const V2App = lazy(() => import("./v2/V2App.jsx"));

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
  const [preferV1, setPreferV1] = useState(() => readPreferV1());
  const [forceDemo, setForceDemo] = useState(false);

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
    setForceDemo(false);
    if (isV2DemoUser(session.user)) {
      setProfile(showcaseProfileFor(session.user));
      setForceDemo(true);
      return;
    }
    apiClient(session.access_token).get("/api/dashboard/me")
      .then(data => {
        if (cancelled) return;
        setProfile(data);
        setForceDemo(isV2DemoUser(session.user));
      })
      .catch(e => {
        if (cancelled) return;
        // Demo / allowlisted v2 accounts can inspect the showcase even when
        // medspa-backend has no practice mapped to this login.
        if (isV2Allowlisted(session.user) || isV2DemoUser(session.user)) {
          setProfile(showcaseProfileFor(session.user));
          setForceDemo(true);
          return;
        }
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

  const allowlisted = Boolean(session && isV2Allowlisted(session.user));
  const showV2 = allowlisted && !preferV1;

  return (
    <AuthContext.Provider value={{
      token: session?.access_token || "",
      practiceSlug: profile?.practice_slug || "",
      logout,
    }}>
      {session ? (
        showV2 ? (
          <Suspense fallback={<Spinner />}>
            <V2App
              user={session.user}
              profile={profile}
              forceDemo={forceDemo || isV2DemoUser(session.user) || Boolean(profile?.showcase)}
              onSwitchToV1={() => {
                writePreferV1(true);
                setPreferV1(true);
              }}
            />
          </Suspense>
        ) : (
          <>
            <Dashboard onUnauth={logout} />
            {allowlisted && (
              <button
                type="button"
                onClick={() => {
                  writePreferV1(false);
                  setPreferV1(false);
                }}
                style={{
                  position: "fixed",
                  right: 16,
                  bottom: 16,
                  zIndex: 40,
                  padding: "8px 12px",
                  borderRadius: 999,
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  color: "var(--text-secondary)",
                  fontSize: 12,
                  cursor: "pointer",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                }}
              >
                Switch to Glowa v2
              </button>
            )}
          </>
        )
      ) : <Login />}
    </AuthContext.Provider>
  );
}
