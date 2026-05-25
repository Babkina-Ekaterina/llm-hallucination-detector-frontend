import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

function AuthPage({ mode = "login", setPage }) {
  const { login, register, isAuthenticated } = useAuth();
  const [formMode, setFormMode] = useState(mode === "auth-register" ? "register" : "login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFormMode(mode === "auth-register" ? "register" : "login");
  }, [mode]);

  useEffect(() => {
    if (isAuthenticated) setPage("analyze");
  }, [isAuthenticated, setPage]);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setNotice(null);

    if (!form.email.trim() || !form.password) {
      setNotice({ type: "error", text: "Введите почту и пароль." });
      return;
    }

    if (formMode === "register" && !form.name.trim()) {
      setNotice({ type: "error", text: "Введите имя." });
      return;
    }

    try {
      setLoading(true);
      if (formMode === "login") {
        await login({ email: form.email.trim(), password: form.password });
      } else {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      }
      setPage("analyze");
    } catch (error) {
      setNotice({
        type: "error",
        text: error?.message || "Не удалось выполнить вход.",
      });
    } finally {
      setLoading(false);
    }
  };

  const isRegister = formMode === "register";

  return (
    <section className="auth-page">
      <form className="auth-form" onSubmit={submit}>
        <h1>{isRegister ? "Регистрация" : "Вход"}</h1>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isRegister ? "auth-tab-active" : ""}`}
            onClick={() => setFormMode("login")}
          >
            Вход
          </button>
          <button
            type="button"
            className={`auth-tab ${isRegister ? "auth-tab-active" : ""}`}
            onClick={() => setFormMode("register")}
          >
            Регистрация
          </button>
        </div>

        {isRegister && (
          <div className="form-field">
            <label>Имя</label>
            <input
              className="input"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Имя"
              autoComplete="name"
            />
          </div>
        )}

        <div className="form-field">
          <label>Почта</label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
          />
        </div>

        <div className="form-field">
          <label>Пароль</label>
          <input
            className="input"
            type="password"
            value={form.password}
            onChange={(event) => updateField("password", event.target.value)}
            placeholder="Минимум 8 символов"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
        </div>

        {notice && (
          <div className={`form-notice form-notice-${notice.type}`}>
            <span className="form-notice-dot" />
            <span>{notice.text}</span>
          </div>
        )}

        <button className={`button auth-submit ${loading ? "button-loading" : ""}`} type="submit" disabled={loading}>
          {loading ? "Проверка..." : isRegister ? "Создать аккаунт" : "Войти"}
        </button>
      </form>
    </section>
  );
}

export default AuthPage;
