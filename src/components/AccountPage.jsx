import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function AccountPage() {
  const { user, logout, updateProfile, deleteProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
  });
  const [deletePassword, setDeletePassword] = useState("");
  const [notice, setNotice] = useState(null);
  const [deleteNotice, setDeleteNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setNotice(null);

    try {
      setSaving(true);
      await updateProfile({
        full_name: form.full_name.trim() || null,
      });
      setNotice({ type: "success", text: "Профиль сохранен." });
    } catch (error) {
      setNotice({ type: "error", text: error?.message || "Не удалось сохранить профиль." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProfile = async (event) => {
    event.preventDefault();
    setDeleteNotice(null);

    if (!deletePassword) {
      setDeleteNotice({ type: "error", text: "Введите пароль для подтверждения." });
      return;
    }

    const confirmed = window.confirm("Удалить профиль и все сохраненные проверки?");
    if (!confirmed) return;

    try {
      setDeleting(true);
      await deleteProfile(deletePassword);
    } catch (error) {
      setDeleteNotice({ type: "error", text: error?.message || "Не удалось удалить профиль." });
    } finally {
      setDeleting(false);
    }
  };

  const createdAt = user?.created_at
    ? new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(user.created_at))
    : "—";

  return (
    <section className="account-page">
      <div className="account-grid account-grid-balanced">
        <form className="account-card account-profile-card" onSubmit={submit}>
          <h2>Данные профиля</h2>

          <div className="form-field compact-field">
            <label>Имя</label>
            <input
              className="input"
              value={form.full_name}
              onChange={(event) => setForm({ full_name: event.target.value })}
              placeholder="Имя"
            />
          </div>

          {notice && (
            <div className={`form-notice form-notice-${notice.type}`}>
              <span className="form-notice-dot" />
              <span>{notice.text}</span>
            </div>
          )}

          <button className="button auth-submit" type="submit" disabled={saving}>
            {saving ? "Сохранение..." : "Сохранить"}
          </button>
        </form>

        <div className="account-right-column">
          <div className="account-card account-info-card">
            <h2>Аккаунт</h2>

            <div className="profile-row">
              <span>Почта</span>
              <strong>{user?.email}</strong>
            </div>

            <div className="profile-row">
              <span>Дата регистрации</span>
              <strong>{createdAt}</strong>
            </div>

            <div className="account-actions">
              <button className="ghost-button" type="button" onClick={logout}>
                Выйти
              </button>
            </div>
          </div>

          <form className="account-card delete-profile-card" onSubmit={handleDeleteProfile}>
            <h2>Удаление профиля</h2>

            <div className="form-field compact-field">
              <label>Пароль</label>
              <input
                className="input"
                type="password"
                value={deletePassword}
                onChange={(event) => setDeletePassword(event.target.value)}
                placeholder="Введите пароль"
                autoComplete="current-password"
              />
            </div>

            {deleteNotice && (
              <div className={`form-notice form-notice-${deleteNotice.type}`}>
                <span className="form-notice-dot" />
                <span>{deleteNotice.text}</span>
              </div>
            )}

            <button className="ghost-button danger-ghost delete-profile-button" type="submit" disabled={deleting}>
              {deleting ? "Удаление..." : "Удалить профиль"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default AccountPage;
