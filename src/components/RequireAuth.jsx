import { useAuth } from "../context/AuthContext";

function RequireAuth({ children, setPage }) {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="page-card access-card">
        <span className="button-spinner dark-spinner" />
        <p>Проверка входа...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="page-card access-card">
        <h1>Войдите в аккаунт</h1>
        <div className="hero-actions">
          <button className="button" type="button" onClick={() => setPage("auth-login")}>Войти</button>
          <button className="ghost-button" type="button" onClick={() => setPage("auth-register")}>Регистрация</button>
        </div>
      </div>
    );
  }

  return children;
}

export default RequireAuth;
