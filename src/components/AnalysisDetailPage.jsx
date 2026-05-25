import { useEffect, useState } from "react";
import { fetchCheckById } from "../api/api";
import ResultView from "./ResultView";

function AnalysisDetailPage({ analysisId, setPage }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDetail() {
      if (!analysisId) {
        setPage("history");
        return;
      }

      try {
        setLoading(true);
        setNotice(null);
        const data = await fetchCheckById(analysisId);
        if (active) setDetail(data);
      } catch (error) {
        if (active) setNotice({ type: "error", text: error?.message || "Не удалось загрузить проверку." });
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDetail();

    return () => {
      active = false;
    };
  }, [analysisId, setPage]);

  if (loading) {
    return <div className="page-card centered-state"><span className="button-spinner dark-spinner" /><p>Загрузка...</p></div>;
  }

  if (notice) {
    return (
      <div className="page-card access-card">
        <div className={`form-notice form-notice-${notice.type}`}>
          <span className="form-notice-dot" />
          <span>{notice.text}</span>
        </div>
        <button className="ghost-button" type="button" onClick={() => setPage("history")}>Вернуться в архив</button>
      </div>
    );
  }

  const result = detail?.result;

  return (
    <section className="detail-page saved-check-page">
      {detail?.prompt ? (
        <div className="saved-question-card">
          <div className="saved-question-title">Вопрос</div>
          <div className="saved-question-text">{detail.prompt}</div>
        </div>
      ) : null}

      {result ? <ResultView result={result} /> : <div className="empty-report"><h2>Отчет недоступен</h2></div>}
    </section>
  );
}

export default AnalysisDetailPage;
