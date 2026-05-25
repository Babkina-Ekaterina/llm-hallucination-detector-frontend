import { useEffect, useState } from "react";
import { analyzePrompt } from "../api/api";

function PromptForm({ model, clearSelectedModel, setResult, loading, setLoading, promptStorageKey = "check_prompt:guest" }) {
  const [prompt, setPrompt] = useState(
    () => localStorage.getItem(promptStorageKey) || ""
  );
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setPrompt(localStorage.getItem(promptStorageKey) || "");
  }, [promptStorageKey]);

  useEffect(() => {
    localStorage.setItem(promptStorageKey, prompt);
  }, [prompt, promptStorageKey]);

  useEffect(() => {
    if (!notice || notice.type !== "success") return;

    const timer = setTimeout(() => {
      setNotice(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const hasDraft = prompt.trim().length > 0;

    const handleBeforeUnload = (event) => {
      if (!hasDraft) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [prompt]);

  const handleClear = () => {
    setPrompt("");
    setNotice(null);
    localStorage.removeItem(promptStorageKey);
    localStorage.removeItem("selected_model");

    if (typeof clearSelectedModel === "function") {
      clearSelectedModel();
    }
  };

  const handleSubmit = async () => {
    setNotice(null);

    if (!model || !prompt.trim()) {
      setNotice({
        type: "error",
        text: "Выберите модель и введите запрос.",
      });
      return;
    }

    try {
      setLoading(true);

      const data = await analyzePrompt(model, prompt);
      setResult(data);

      const saved = data?.raw_meta?.saved_to_history === true;
      setNotice({
        type: "success",
        text: saved ? "Проверка завершена и сохранена." : "Проверка завершена.",
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error?.message || "Во время проверки произошла ошибка.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="prompt-panel">
      <textarea
        className="textarea check-textarea"
        rows="7"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Введите запрос для проверки ответа модели..."
      />

      {notice && (
        <div className={`form-notice form-notice-${notice.type}`}>
          <span className="form-notice-dot" />
          <span>{notice.text}</span>
        </div>
      )}

      <div className="prompt-actions">
        <button
          className={`button ${loading ? "button-loading" : ""}`}
          onClick={handleSubmit}
          disabled={loading}
          type="button"
        >
          {loading ? (
            <span className="button-loading-content">
              <span className="button-spinner" />
              <span>Проверка...</span>
            </span>
          ) : (
            "Запустить проверку"
          )}
        </button>
        <button
          className="ghost-button"
          type="button"
          onClick={handleClear}
          disabled={loading || (!prompt.trim() && !model)}
        >
          Очистить
        </button>
      </div>
    </div>
  );
}

export default PromptForm;
