import { useEffect, useMemo, useState } from "react";
import AccountPage from "./components/AccountPage";
import AnalysisDetailPage from "./components/AnalysisDetailPage";
import AnalyzePage from "./components/AnalyzePage";
import AppShell from "./components/AppShell";
import AuthPage from "./components/AuthPage";
import HistoryPage from "./components/HistoryPage";
import HomePage from "./components/HomePage";
import RequireAuth from "./components/RequireAuth";
import { AuthProvider, useAuth } from "./context/AuthContext";

function readJsonFromStorage(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function stateFromPath() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";

  if (path === "/") return { page: "home", analysisId: null };
  if (path === "/check") return { page: "analyze", analysisId: null };
  if (path === "/archive") return { page: "history", analysisId: null };
  if (path.startsWith("/archive/")) {
    return { page: "analysis-detail", analysisId: decodeURIComponent(path.replace("/archive/", "")) };
  }
  if (path === "/profile") return { page: "account", analysisId: null };
  if (path === "/login") return { page: "auth-login", analysisId: null };
  if (path === "/register") return { page: "auth-register", analysisId: null };

  return { page: "home", analysisId: null };
}

function pathFromPage(page, analysisId) {
  if (page === "home") return "/";
  if (page === "analyze") return "/check";
  if (page === "history") return "/archive";
  if (page === "analysis-detail" && analysisId) return `/archive/${encodeURIComponent(analysisId)}`;
  if (page === "account") return "/profile";
  if (page === "auth-login") return "/login";
  if (page === "auth-register") return "/register";
  return "/";
}

function AppContent() {
  const { user } = useAuth();
  const userKey = user?.id || "guest";
  const initialState = stateFromPath();

  const [page, setPageState] = useState(initialState.page);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState(initialState.analysisId);
  const [selectedModel, setSelectedModel] = useState(
    () => localStorage.getItem("selected_model") || ""
  );

  const resultStorageKey = useMemo(() => `check_result:${userKey}`, [userKey]);
  const promptStorageKey = useMemo(() => `check_prompt:${userKey}`, [userKey]);
  const [result, setResult] = useState(() => readJsonFromStorage(resultStorageKey));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      const next = stateFromPath();
      setPageState(next.page);
      setSelectedAnalysisId(next.analysisId);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    localStorage.setItem("selected_model", selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    setResult(readJsonFromStorage(resultStorageKey));
  }, [resultStorageKey]);

  const navigate = (nextPage, options = {}) => {
    const nextAnalysisId = options.analysisId ?? null;
    const nextPath = pathFromPage(nextPage, nextAnalysisId);

    if (window.location.pathname !== nextPath) {
      window.history.pushState({ page: nextPage, analysisId: nextAnalysisId }, "", nextPath);
    }

    setPageState(nextPage);
    setSelectedAnalysisId(nextAnalysisId);
  };

  const saveCurrentResult = (nextResult) => {
    setResult(nextResult);
    if (nextResult) {
      localStorage.setItem(resultStorageKey, JSON.stringify(nextResult));
    } else {
      localStorage.removeItem(resultStorageKey);
    }
  };

  const openAnalysis = (id) => {
    if (id) {
      navigate("analysis-detail", { analysisId: id });
    } else {
      navigate("history");
    }
  };

  const renderPage = () => {
    if (page === "home") return <HomePage setPage={navigate} />;

    if (page === "auth-login" || page === "auth-register") {
      return <AuthPage mode={page} setPage={navigate} />;
    }

    if (page === "history") {
      return (
        <RequireAuth setPage={navigate}>
          <HistoryPage setPage={navigate} openAnalysis={openAnalysis} />
        </RequireAuth>
      );
    }

    if (page === "analysis-detail") {
      return (
        <RequireAuth setPage={navigate}>
          <AnalysisDetailPage analysisId={selectedAnalysisId} setPage={navigate} openAnalysis={openAnalysis} />
        </RequireAuth>
      );
    }

    if (page === "account") {
      return (
        <RequireAuth setPage={navigate}>
          <AccountPage setPage={navigate} />
        </RequireAuth>
      );
    }

    return (
      <AnalyzePage
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        result={result}
        setResult={saveCurrentResult}
        loading={loading}
        setLoading={setLoading}
        setPage={navigate}
        promptStorageKey={promptStorageKey}
      />
    );
  };

  return (
    <AppShell page={page} setPage={navigate}>
      {renderPage()}
    </AppShell>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
