import { useEffect, useState } from "react";
import logoSrc from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { page: "home", label: "Главная" },
  { page: "analyze", label: "Проверка" },
  { page: "history", label: "Архив", protected: true },
];

function AppShell({ page, setPage, children }) {
  const { user, isAuthenticated, logout, initializing } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (target) => {
    if (target === page) return;
    setPage(target);
  };

  const displayName = user?.full_name || user?.email;

  return (
    <div className="app-shell">
      <header className={`topbar ${scrolled ? "topbar-scrolled" : ""}`}>
        <button className="brand-block" type="button" onClick={() => handleNav("home")}>
          <img className="brand-logo" src={logoSrc} alt="" />
          <span className="brand-copy">
            <span className="brand-title">Анализ галлюцинаций LLM</span>
            <span className="brand-subtitle">система проверки ответов</span>
          </span>
        </button>

        <nav className="top-nav" aria-label="Основная навигация">
          {navItems.map((item) => {
            if (item.protected && !isAuthenticated) return null;

            return (
              <button
                key={item.page}
                type="button"
                className={`nav-link ${page === item.page ? "nav-link-active" : ""}`}
                onClick={() => handleNav(item.page)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="top-actions">
          {initializing ? (
            <span className="session-chip muted-session-chip">Проверка входа</span>
          ) : isAuthenticated ? (
            <>
              <button className="session-chip" type="button" onClick={() => handleNav("account")}>
                {displayName}
              </button>
              <button className="ghost-button small-action" type="button" onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <button className="ghost-button small-action" type="button" onClick={() => handleNav("auth-login")}>
                Войти
              </button>
              <button className="button small-primary" type="button" onClick={() => handleNav("auth-register")}>
                Регистрация
              </button>
            </>
          )}
        </div>
      </header>

      <main className="page-transition">{children}</main>
    </div>
  );
}

export default AppShell;
