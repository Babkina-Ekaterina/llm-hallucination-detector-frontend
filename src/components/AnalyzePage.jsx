import ModelSelector from "./ModelSelector";
import PromptForm from "./PromptForm";
import ResultView from "./ResultView";
import { useAuth } from "../context/AuthContext";

function AnalyzePage({ selectedModel, setSelectedModel, result, setResult, loading, setLoading, promptStorageKey }) {
  const { isAuthenticated } = useAuth();

  const clearSelectedModel = () => {
    localStorage.removeItem("selected_model");
    setSelectedModel("");
  };

  return (
    <section className="analysis-page">
      <div className="check-input-card">
        <div className="check-input-head">
          <div className="check-model-field">
            <ModelSelector
              key={selectedModel || "empty-model"}
              selectedModel={selectedModel || ""}
              setSelectedModel={setSelectedModel}
              label={null}
              placeholder="Выберете модель"
            />
          </div>

          <div className="analysis-status-card">
            <span className={isAuthenticated ? "status-dot status-dot-ok" : "status-dot status-dot-warn"} />
            <span>{isAuthenticated ? "Сохранение включено" : "Гостевой режим"}</span>
          </div>
        </div>

        <PromptForm
          model={selectedModel || ""}
          clearSelectedModel={clearSelectedModel}
          setResult={setResult}
          loading={loading}
          setLoading={setLoading}
          promptStorageKey={promptStorageKey}
        />
      </div>

      {result ? (
        <ResultView result={result} />
      ) : (
        <div className="empty-report">
          <h2>Пока нет данных</h2>
        </div>
      )}
    </section>
  );
}

export default AnalyzePage;
