import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteCheck, deleteChecksByIds, fetchChecks, fetchCheckStats } from "../api/api";
import HistoryFilters from "./HistoryFilters";

const defaultFilters = {
  q: "",
  model: [],
  task_type: [],
  hallucination_type: [],
  verification_status: [],
  hallucination_detected: "",
  has_external_sources: "",
  probability_min: "",
  probability_max: "",
  confidence_min: "",
  confidence_max: "",
  external_sources_min: "",
  external_sources_max: "",
  claim_count_min: "",
  claim_count_max: "",
  sentence_count_min: "",
  sentence_count_max: "",
  supported_claims_min: "",
  supported_claims_max: "",
  unsupported_claims_min: "",
  unsupported_claims_max: "",
  contradicted_claims_min: "",
  contradicted_claims_max: "",
  created_from: "",
  created_to: "",
  sort_by: "created_at",
  sort_order: "desc",
};

const labelMap = {
  factual_error: "Фактическая ошибка",
  logical_inconsistency: "Логическое противоречие",
  fabricated_source_or_entity: "Выдуманная сущность",
  overclaim_or_overconfidence: "Излишняя уверенность",
  unverifiable_or_uncertain: "Непроверяемое или неопределенное",
  factual_qa: "Фактологический вопрос",
  reasoning: "Рассуждение",
  summarization: "Краткий пересказ",
  creative: "Творческий запрос",
  code: "Код",
  opinion: "Мнение",
  general: "Общий запрос",
};

function filterValue(value) {
  if (Array.isArray(value)) return value.length ? value.join(",") : "";
  return value;
}

function cleanQuery(filters, page, pageSize = 10) {
  const query = { page, page_size: pageSize };

  Object.entries(filters).forEach(([key, value]) => {
    const prepared = filterValue(value);
    if (prepared === "" || prepared === null || prepared === undefined) return;

    if (key === "created_from") {
      query.created_from = `${prepared}T00:00:00`;
      return;
    }

    if (key === "created_to") {
      query.created_to = `${prepared}T23:59:59`;
      return;
    }

    query[key] = prepared;
  });

  return query;
}

function hasFilterValue(value) {
  if (Array.isArray(value)) return value.length > 0;
  return value !== "" && value !== null && value !== undefined;
}

function formatPercent(value) {
  return typeof value === "number" ? `${Math.round(value * 100)}%` : "—";
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getPageNumbers(current, total) {
  if (total <= 1) return [1];

  const pages = new Set([1, total, current, current - 1, current + 1]);
  return Array.from(pages)
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
}

function getReportStatus(item) {
  return item?.hallucination_detected ? "Риск обнаружен" : "Ответ выглядит стабильным";
}

function getReportStatusClass(item) {
  return item?.hallucination_detected ? "meta-pill meta-pill-danger" : "meta-pill meta-pill-success";
}

function HistoryPage({ openAnalysis }) {
  const [filters, setFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [pageNumber, setPageNumber] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, page_size: 10, pages: 0 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setNotice(null);

      const [list, overview] = await Promise.all([
        fetchChecks(cleanQuery(appliedFilters, pageNumber)),
        fetchCheckStats(),
      ]);

      setData(list || { items: [], total: 0, page: 1, page_size: 10, pages: 0 });
      setStats(overview);
      setSelectedIds([]);
    } catch (error) {
      setNotice({ type: "error", text: error?.message || "Не удалось загрузить архив." });
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, pageNumber]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const applyFilters = () => {
    setPageNumber(1);
    setAppliedFilters(filters);
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
    setPageNumber(1);
    setFiltersOpen(false);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Удалить эту проверку из архива?");
    if (!confirmed) return;

    try {
      await deleteCheck(id);
      setNotice({ type: "success", text: "Проверка удалена." });
      await loadData();
    } catch (error) {
      setNotice({ type: "error", text: error?.message || "Не удалось удалить проверку." });
    }
  };

  const toggleSelected = (id) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const visibleIds = data.items.map((item) => item.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((current) => current.filter((id) => !visibleIds.includes(id)));
      return;
    }

    setSelectedIds((current) => Array.from(new Set([...current, ...visibleIds])));
  };

  const deleteSelected = async () => {
    if (!selectedIds.length) return;

    const confirmed = window.confirm(`Удалить выбранные проверки: ${selectedIds.length}?`);
    if (!confirmed) return;

    try {
      setLoading(true);
      await deleteChecksByIds(selectedIds);
      setNotice({ type: "success", text: "Выбранные проверки удалены." });
      await loadData();
    } catch (error) {
      setNotice({ type: "error", text: error?.message || "Не удалось удалить выбранные проверки." });
    } finally {
      setLoading(false);
    }
  };

  const deleteAllFound = async () => {
    if (!data.total) return;

    const confirmed = window.confirm(`Удалить все проверки, подходящие под текущие фильтры: ${data.total}?`);
    if (!confirmed) return;

    try {
      setLoading(true);

      const firstPage = await fetchChecks(cleanQuery(appliedFilters, 1, 100));
      const pages = firstPage?.pages || 1;
      const ids = [...(firstPage?.items || []).map((item) => item.id)];

      for (let page = 2; page <= pages; page += 1) {
        const part = await fetchChecks(cleanQuery(appliedFilters, page, 100));
        ids.push(...(part?.items || []).map((item) => item.id));
      }

      await deleteChecksByIds(ids);
      setNotice({ type: "success", text: "Все выбранные фильтрами проверки удалены." });
      setPageNumber(1);
      await loadData();
    } catch (error) {
      setNotice({ type: "error", text: error?.message || "Не удалось удалить проверки." });
    } finally {
      setLoading(false);
    }
  };

  const topType = useMemo(() => {
    const entries = Object.entries(stats?.by_hallucination_type || {});
    if (!entries.length) return "Нет данных";

    entries.sort((a, b) => b[1] - a[1]);
    return labelMap[entries[0][0]] || entries[0][0];
  }, [stats]);

  const activeFilterCount = Object.entries(appliedFilters).filter(([key, value]) => {
    if (key === "sort_by" || key === "sort_order") return false;
    return hasFilterValue(value);
  }).length;

  const pages = getPageNumbers(data.page || pageNumber, data.pages || 0);

  return (
    <section className="history-page">
      <div className="stats-grid archive-stats-grid">
        <div className="stat-card archive-stat-card">
          <span>Всего проверок</span>
          <strong>{stats?.total ?? 0}</strong>
        </div>
        <div className="stat-card archive-stat-card">
          <span>Средняя вероятность</span>
          <strong>{formatPercent(stats?.average_probability)}</strong>
        </div>
        <div className="stat-card archive-stat-card">
          <span>Средняя уверенность</span>
          <strong>{formatPercent(stats?.average_confidence)}</strong>
        </div>
        <div className="stat-card archive-stat-card">
          <span>Частый тип</span>
          <strong>{topType}</strong>
        </div>
      </div>

      <div className="archive-toolbar">
        <div className="toolbar-left">
          <button className="ghost-button" type="button" onClick={() => setFiltersOpen(true)}>
            Фильтры{activeFilterCount ? `: ${activeFilterCount}` : ""}
          </button>
          <button className="ghost-button" type="button" onClick={resetFilters} disabled={loading || !activeFilterCount}>
            Сбросить
          </button>
        </div>

        <div className="toolbar-right">
          <button className="ghost-button" type="button" onClick={toggleAllVisible} disabled={!data.items.length || loading}>
            {allVisibleSelected ? "Снять выбор" : "Выбрать все"}
          </button>
          <button className="ghost-button danger-ghost" type="button" onClick={deleteSelected} disabled={!selectedIds.length || loading}>
            Удалить выбранные
          </button>
          <button className="ghost-button danger-ghost" type="button" onClick={deleteAllFound} disabled={!data.total || loading}>
            Удалить все
          </button>
        </div>
      </div>

      <HistoryFilters
        open={filtersOpen}
        filters={filters}
        setFilters={setFilters}
        onApply={applyFilters}
        onReset={resetFilters}
        onClose={() => setFiltersOpen(false)}
        loading={loading}
      />

      {notice && (
        <div className={`form-notice form-notice-${notice.type}`}>
          <span className="form-notice-dot" />
          <span>{notice.text}</span>
        </div>
      )}

      <div className="history-list">
        {loading ? (
          <div className="page-card centered-state"><span className="button-spinner dark-spinner" /><p>Загрузка...</p></div>
        ) : data.items.length ? (
          data.items.map((item) => (
            <article
              className="analysis-row archive-clickable-row"
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => openAnalysis(item.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openAnalysis(item.id);
                }
              }}
            >
              <label className="row-check" onClick={(event) => event.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggleSelected(item.id)}
                  aria-label="Выбрать проверку"
                />
              </label>

              <div className="analysis-row-main">
                <div className="analysis-row-top">
                  <span className={getReportStatusClass(item)}>
                    {getReportStatus(item)}
                  </span>
                  <span className="meta-pill">{formatDate(item.created_at)}</span>
                </div>

                <h3>{item.prompt_preview || "Запрос без текста"}</h3>
                <p>{item.answer_preview || "Ответ недоступен"}</p>

                <div className="analysis-row-tags">
                  <span className="mini-tag">Модель: {item.model}</span>
                  <span className="mini-tag">Вероятность: {formatPercent(item.overall_probability)}</span>
                  <span className="mini-tag">Уверенность: {formatPercent(item.confidence)}</span>
                  <span className="mini-tag">Утверждений: {item.claim_count}</span>
                  <span className="mini-tag">Источников: {Number(item.external_sources_count || 0)}</span>
                  {item.primary_hallucination_type ? (
                    <span className="mini-tag">{labelMap[item.primary_hallucination_type] || item.primary_hallucination_type}</span>
                  ) : null}
                </div>
              </div>

              <div className="analysis-row-actions" onClick={(event) => event.stopPropagation()}>
                <button className="ghost-button danger-ghost" type="button" onClick={() => handleDelete(item.id)}>
                  Удалить
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-report">
            <h2>Проверки не найдены</h2>
          </div>
        )}
      </div>

      {data.total > 0 && (
        <div className="pagination">
          <button className="ghost-button" type="button" disabled={pageNumber <= 1 || loading} onClick={() => setPageNumber((value) => Math.max(1, value - 1))}>Назад</button>

          <div className="page-buttons">
            {pages.map((page) => (
              <button
                key={page}
                className={`page-number ${page === data.page ? "page-number-active" : ""}`}
                type="button"
                onClick={() => setPageNumber(page)}
                disabled={loading}
              >
                {page}
              </button>
            ))}
          </div>

          <button className="ghost-button" type="button" disabled={pageNumber >= data.pages || loading} onClick={() => setPageNumber((value) => Math.min(data.pages, value + 1))}>Вперед</button>
          <span className="pagination-total">Всего: {data.total}</span>
        </div>
      )}
    </section>
  );
}

export default HistoryPage;
