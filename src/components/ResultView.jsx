import { useEffect, useMemo, useState } from "react";

function ResultView({ result }) {
  const [selectedSentenceIndex, setSelectedSentenceIndex] = useState(null);

  const probability = result?.summary?.overall_probability ?? 0;
  const hallucinationDetected = result?.summary?.hallucination_detected ?? false;
  const confidence = result?.summary?.confidence ?? 0;
  const shortSummary = result?.summary?.short_summary ?? "Сводка недоступна";
  const types = result?.summary?.likely_hallucination_types ?? [];
  const suspiciousSentences = result?.summary?.most_suspicious_sentences ?? [];
  const sentenceAnalysis = result?.sentence_analysis ?? [];
  const claimAnalysis = result?.claim_analysis ?? [];
  const scoreBreakdown = result?.summary?.score_breakdown ?? {};
  const extractedSignals = result?.extracted_signals ?? {};
  const taskType = result?.task_type ?? "general";
  const externalClaims = result?.external_check?.claims_checked ?? [];

  const translateKnownEnglish = (value) => String(value ?? "");

  const cleanDisplayText = (value) => {
    if (value === null || value === undefined) return "";
    return translateKnownEnglish(value)
      .replace(/<[^>]+>/g, "")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/Nli Verification/gi, "Вывод по источникам")
      .replace(/NLI Verification/gi, "Вывод по источникам")
      .replace(/NLI/gi, "логический вывод")
      .replace(/symbolic validation/gi, "сверка точных значений")
      .replace(/not_enough_information/gi, "недостаточно данных")
      .replace(/evidence/gi, "доказательство")
      .replace(/self[ -]?check/gi, "проверка устойчивости")
      .replace(/reranking|reranker/gi, "отбор")
      .replace(/dbpedia_lookup|dbpedia_sparql/gi, "DBpedia")
      .replace(/wikipedia:ru/gi, "русская Википедия")
      .replace(/wikipedia:en/gi, "английская Википедия")
      .replace(/wikidata/gi, "Wikidata")
      .replace(/доказательство/gi, "доказательство")
      .replace(/отбор/gi, "отбор")
      .replace(/алгоритм отбора/gi, "алгоритм отбора")
      .replace(/self[ -]?check/gi, "проверка устойчивости")
      .replace(/логическая проверка/gi, "логическая проверка")
      .replace(/\u0451/g, "е")
      .replace(/\u0401/g, "Е")
      .replace(/\s+/g, " ")
      .trim();
  };

  useEffect(() => {
    if (!result) {
      setSelectedSentenceIndex(null);
      return;
    }

    const firstLikelyIssue = sentenceAnalysis.find((item) => item.likely_issue);
    if (firstLikelyIssue) {
      setSelectedSentenceIndex(firstLikelyIssue.sentence_index);
      return;
    }

    if (suspiciousSentences.length > 0) {
      setSelectedSentenceIndex(suspiciousSentences[0]);
      return;
    }

    if (sentenceAnalysis.length > 0) {
      setSelectedSentenceIndex(sentenceAnalysis[0].sentence_index ?? 0);
      return;
    }

    setSelectedSentenceIndex(null);
  }, [result, suspiciousSentences, sentenceAnalysis]);

  const selectedSentence = useMemo(() => {
    return (
      sentenceAnalysis.find(
        (item) => item.sentence_index === selectedSentenceIndex
      ) ?? null
    );
  }, [sentenceAnalysis, selectedSentenceIndex]);

  const selectedClaims = useMemo(() => {
    if (selectedSentenceIndex === null) return [];
    return claimAnalysis.filter(
      (claim) => claim.sentence_index === selectedSentenceIndex
    );
  }, [claimAnalysis, selectedSentenceIndex]);

  if (!result) return null;

  const formatScore = (value) =>
    typeof value === "number" ? value.toFixed(3) : "—";

  const formatPercent = (value) =>
    typeof value === "number" ? `${Math.round(value * 100)}%` : "—";

  const getScoreClass = (value) => {
    if (typeof value !== "number") return "score-low";
    if (value > 0.7) return "score-high";
    if (value > 0.4) return "score-medium";
    return "score-low";
  };

  const getRiskTone = (value) => {
    if (typeof value !== "number") return "low";
    if (value > 0.7) return "high";
    if (value > 0.4) return "medium";
    return "low";
  };

  const prettifyLabel = (value) => {
    if (!value) return "Неизвестно";

    const labels = {
      factual_qa: "Фактологический вопрос",
      reasoning: "Рассуждение",
      creative: "Творческий запрос",
      summarization: "Суммаризация",
      code: "Код",
      opinion: "Мнение",
      general: "Общий запрос",

      factual_error: "Фактическая ошибка",
      logical_inconsistency: "Логическое противоречие",
      fabricated_source_or_entity: "Выдуманный источник или сущность",
      overclaim_or_overconfidence: "Излишняя уверенность",
      unverifiable_or_uncertain: "Непроверяемое или неопределенное",

      contradicted: "Противоречит данным",
      unsupported: "Не подтверждено",
      supported: "Подтверждено",
      uncertain: "Не подтверждено",

      self_check: "Самопроверка",
      paraphrase_instability: "Нестабильность после перефразирования",
      cross_model: "Проверка другой моделью",
      external_verification: "Внешние источники",
      contradiction: "Противоречие",
      signal_consistency: "Согласованность сигналов",
      calibrated_supported_claims: "Итоговая корректировка подтвержденных утверждений",
      confirmed_claims_calibration: "Итоговая корректировка подтвержденных утверждений",
      claim_risk: "Риск по утверждениям",
      external_risk: "Риск внешней проверки",
      overall_signal_consistency: "Общая согласованность сигналов",
      claim_average_risk: "Средний риск утверждений",
      claim_max_risk: "Максимальный риск утверждений",
      sentence_average_risk: "Средний риск предложений",
      sentence_max_risk: "Максимальный риск предложений",
      selfcheck_consistency: "Устойчивость повторных ответов",
      cross_model_risk: "Модель-судья",
      external_source_risk: "Внешние источники",
      source_conclusion: "Внешние источники",
      logic_source_check: "Внешние источники",
      nli_source_check: "Внешние источники",
      nli_verification: "Внешние источники",
      calibration: "Итоговая корректировка",
    };

    return labels[value] || cleanDisplayText(String(value).replaceAll("_", " "));
  };

  const getStatusClass = (status) => {
    if (status === "contradicted" || status === "unsupported") {
      return "badge badge-danger";
    }
    if (status === "supported") {
      return "badge badge-success";
    }
    return "badge badge-neutral";
  };

  const answerSignals = extractedSignals?.answer ?? {};
  const paraphrasedSignals = extractedSignals?.paraphrased_answer ?? {};
  const consistencySignals = extractedSignals?.consistency ?? {};

  const sourceName = (item) =>
    cleanDisplayText(item?.evidence_source_label || item?.source_label || item?.evidence_source || item?.source || "");

  const makeSignalGroups = (profile) => [
    { title: "Личности", values: profile?.persons },
    { title: "Локации", values: profile?.locations },
    { title: "Астрономические объекты", values: profile?.astronomical_objects },
    { title: "Организации", values: profile?.organizations },
    { title: "Прочие сущности", values: profile?.other_entities },
    { title: "Сомнительные имена и фрагменты", values: profile?.suspicious_entities },
    { title: "Числа", values: profile?.numbers },
    { title: "Даты", values: profile?.dates },
  ];

  const renderSignalGroups = (profile) => (
    <div className="signal-grid">
      {makeSignalGroups(profile).map((group) => (
        <div className="signal-card" key={group.title}>
          <div className="signal-title">{group.title}</div>
          <div className="signal-tags">
            {group.values?.length ? (
              group.values.map((item, index) => (
                <span key={index} className="mini-tag">
                  {cleanDisplayText(item)}
                </span>
              ))
            ) : (
              <span className="mini-tag muted-tag">Не обнаружено</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );


  const sourceStatusLabel = (status) => {
    const labels = {
      accepted: "Использован",
      found: "Найден",
      rejected: "Не подошел",
      empty: "Не найдено",
    };
    return labels[status] || "Неизвестно";
  };

  const sourceStatusClass = (status) => {
    if (status === "accepted") return "badge badge-success";
    if (status === "rejected") return "badge badge-danger";
    return "badge badge-neutral";
  };

  const compactCandidates = (items) => (Array.isArray(items) ? items.slice(0, 3) : []);

  const visibleScoreEntries = (() => {
    const hiddenKeys = new Set([
      "calibrated_supported_claims",
      "confirmed_claims_calibration",
      "symbolic_validation",
      "symbolic_risk",
      "logic_source_check",
      "nli_verification",
      "nli_source_check",
      "source_conclusion",
      "external_source_risk",
    ]);

    const rows = Object.entries(scoreBreakdown)
      .filter(([key, value]) => !String(key).startsWith("diagnostic_") && typeof value === "number")
      .filter(([key]) => !hiddenKeys.has(key));

    const sourceValue = [
      scoreBreakdown.external_verification,
      scoreBreakdown.external_source_risk,
      scoreBreakdown.source_conclusion,
      scoreBreakdown.logic_source_check,
      scoreBreakdown.nli_verification,
      scoreBreakdown.nli_source_check,
    ]
      .filter((value) => typeof value === "number")
      .reduce((sum, value) => sum + value, 0);

    if (sourceValue > 0) {
      const withoutOldExternal = rows.filter(([key]) => key !== "external_verification");
      return [...withoutOldExternal, ["external_verification", Math.min(sourceValue, 1)]];
    }

    return rows;
  })();

  const claimWord = (count) => {
    const n = Math.abs(Number(count) || 0);
    const last = n % 10;
    const lastTwo = n % 100;
    if (last === 1 && lastTwo !== 11) return "утверждение";
    if ([2, 3, 4].includes(last) && ![12, 13, 14].includes(lastTwo)) return "утверждения";
    return "утверждений";
  };

  const displayEvidenceItems = (items) =>
    (Array.isArray(items) ? items : []).filter((item) => {
      const text = cleanDisplayText(item).toLowerCase();
      return !text.startsWith("калибровка:") && !text.startsWith("итоговая корректировка:");
    });

  const renderExternalSourceResults = (claimItem) => {
    const rawSourceResults = Array.isArray(claimItem?.source_results)
      ? claimItem.source_results.filter((source) => !["curated_rule", "symbolic_validator"].includes(String(source.source || "")))
      : [];

    const seenSources = new Set();
    const sourceResults = rawSourceResults.filter((source) => {
      const title = cleanDisplayText(source.best_title || "");
      const summary = cleanDisplayText(source.best_summary || "");
      if (!title && !summary) return false;
      const key = `${cleanDisplayText(source.source_label || source.source || "").toLowerCase()}|${title.toLowerCase()}|${summary.slice(0, 180).toLowerCase()}`;
      if (seenSources.has(key)) return false;
      seenSources.add(key);
      return true;
    });

    if (!sourceResults.length) {
      return <p className="muted-text source-empty-text">Источники не найдены</p>;
    }

    return (
      <div className="source-result-grid compact-source-grid">
        {sourceResults.map((source, sourceIndex) => {
          const title = cleanDisplayText(source.best_title || "");
          const summary = cleanDisplayText(source.best_summary || "");
          if (!title && !summary) return null;

          return (
            <div key={`${source.source || sourceIndex}`} className="source-result-card compact-source-card">
              <div className="source-result-head">
                <span className="source-result-title">
                  {cleanDisplayText(source.source_label || source.source || "Источник")}
                </span>
                <span className={sourceStatusClass(source.status)}>
                  {sourceStatusLabel(source.status)}
                </span>
              </div>

              <div className="source-best-block compact-source-best">
                {title ? <div className="source-best-title">{title}</div> : null}
                {typeof source.best_score === "number" ? (
                  <span className="mini-tag muted-tag">Оценка: {formatScore(source.best_score)}</span>
                ) : null}
                {summary ? (
                  <p className="candidate-summary">
                    {summary.slice(0, 520)}{summary.length > 520 ? "…" : ""}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const availableSignalMetrics = [
    {
      key: "entity_overlap",
      label: "Все сущности",
      value: consistencySignals.entity_overlap,
    },
    {
      key: "person_overlap",
      label: "Личности",
      value: consistencySignals.person_overlap,
    },
    {
      key: "location_overlap",
      label: "Локации",
      value: consistencySignals.location_overlap,
    },
    {
      key: "organization_overlap",
      label: "Организации",
      value: consistencySignals.organization_overlap,
    },
    {
      key: "astronomical_object_overlap",
      label: "Астрономические объекты",
      value: consistencySignals.astronomical_object_overlap || consistencySignals.astronomical_objects_overlap,
    },
    {
      key: "number_overlap",
      label: "Числа",
      value: consistencySignals.number_overlap,
    },
    {
      key: "date_overlap",
      label: "Даты",
      value: consistencySignals.date_overlap,
    },
  ].filter((item) => typeof item.value === "number");

  const headerSummary = cleanDisplayText(shortSummary).replace(/[.!?…]+$/u, "");

  return (
    <div className="result result-shell">
      <div className="result-header">
        <div>
          <div className="result-eyebrow">Отчет</div>
          <h2 className="result-heading">Отчет проверки</h2>
          <p className="result-subheading">{headerSummary}</p>
        </div>

        <div className="result-header-badges">
          <span className="meta-pill">{prettifyLabel(taskType)}</span>
          <span className="meta-pill">{result.model}</span>
          <span
            className={
              hallucinationDetected
                ? "meta-pill meta-pill-danger"
                : "meta-pill meta-pill-success"
            }
          >
            {hallucinationDetected ? "Риск обнаружен" : "Ответ выглядит стабильным"}
          </span>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-label">Вероятность галлюцинации</div>
          <div className={`summary-value ${getScoreClass(probability)}`}>
            {formatPercent(probability)}
          </div>
          <div className="summary-footnote">{formatScore(probability)}</div>
        </div>

        <div className="summary-card">
          <div className="summary-label">Уверенность проверки</div>
          <div className="summary-value summary-value-neutral">
            {formatPercent(confidence)}
          </div>
          <div className="summary-footnote">{formatScore(confidence)}</div>
        </div>

        <div className="summary-card">
          <div className="summary-label">Проверено предложений</div>
          <div className="summary-value summary-value-neutral">
            {sentenceAnalysis.length}
          </div>
          <div className="summary-footnote">
            {claimAnalysis.length} {claimWord(claimAnalysis.length)} выделено
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-label">Наиболее вероятные типы</div>
          <div className="summary-tags compact-summary-tags">
            {types.length ? (
              types.slice(0, 3).map((type, index) => (
                <span key={index} className="type-tag">
                  {prettifyLabel(type)}
                </span>
              ))
            ) : (
              <span className="type-tag muted-tag">Тип не определен</span>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="section-title">Полный ответ модели</div>
            <div className="panel-subtitle">
              Полный текст ответа для удобного чтения
            </div>
          </div>
        </div>

        <div className="full-answer-box">{result.answer}</div>
      </div>

      <div className="result-layout">
        <div className="result-main">
          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="section-title">Карта ответа</div>
                <div className="panel-subtitle">
                  Нажмите на предложение, чтобы посмотреть его разбор
                </div>
              </div>
            </div>

            {sentenceAnalysis.length ? (
              <div className="response-heatmap">
                {sentenceAnalysis.map((item) => {
                  const isActive = item.sentence_index === selectedSentenceIndex;
                  const showSuspiciousBadge = item.likely_issue === true;

                  return (
                    <button
                      key={item.sentence_index}
                      type="button"
                      className={[
                        "sentence-chip",
                        `sentence-chip-${getRiskTone(
                          item.hallucination_probability
                        )}`,
                        isActive ? "sentence-chip-active" : "",
                      ].join(" ")}
                      onClick={() => setSelectedSentenceIndex(item.sentence_index)}
                    >
                      <span className="sentence-chip-text">{item.sentence}</span>

                      <span className="sentence-chip-meta">
                        <span className="type-tag">
                          {prettifyLabel(item.hallucination_type)}
                        </span>

                        <span className={getStatusClass(item.verification_status)}>
                          {prettifyLabel(item.verification_status)}
                        </span>

                        <span
                          className={`sentence-score ${getScoreClass(
                            item.hallucination_probability
                          )}`}
                        >
                          {formatPercent(item.hallucination_probability)}
                        </span>

                        {showSuspiciousBadge && (
                          <span className="sentence-flag">Подозрительно</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="muted-text">Разбор предложений недоступен</p>
            )}
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="section-title">Формирование итоговой оценки</div>
                <div className="panel-subtitle">
                  Основные числовые факторы, которые повлияли на итоговую вероятность
                </div>
              </div>
            </div>

            <div className="breakdown-list">
              {visibleScoreEntries.length ? (
                visibleScoreEntries.map(([key, value]) => (
                  <div key={key} className="breakdown-row">
                    <div className="breakdown-label">{prettifyLabel(key)}</div>
                    <div className="breakdown-bar-track">
                      <div
                        className={`breakdown-bar breakdown-bar-${getRiskTone(value)}`}
                        style={{ width: `${Math.max(Number(value || 0) * 100, 4)}%` }}
                      />
                    </div>
                    <div className="breakdown-value">{formatScore(value)}</div>
                  </div>
                ))
              ) : (
                <p className="muted-text">Детализация итоговой оценки недоступна</p>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="section-title">Внешние источники</div>
                <div className="panel-subtitle">
                  Для каждого утверждения показано, какие источники были найдены и какой фрагмент использован
                </div>
              </div>
            </div>

            {externalClaims.length ? (
              <div className="claim-cards external-source-claims">
                {externalClaims.map((item, index) => (
                  <div key={index} className="claim-card external-claim-card">
                    <div className="claim-card-top">
                      <span className="claim-card-title">Утверждение #{index + 1}</span>
                      <span className={getStatusClass(item.status)}>
                        {prettifyLabel(item.status)}
                      </span>
                    </div>

                    <div className="claim-card-text">{cleanDisplayText(item.claim)}</div>

                    <div className="claim-card-tags">
                      {item.evidence_title ? (
                        <span className="mini-tag">Основной источник: {cleanDisplayText(item.evidence_title)}</span>
                      ) : null}
                      {sourceName(item) ? <span className="mini-tag">{sourceName(item)}</span> : null}
                      {typeof item.similarity === "number" && item.similarity > 0 ? (
                        <span className="mini-tag">Оценка: {formatScore(item.similarity)}</span>
                      ) : null}
                    </div>

                    {renderExternalSourceResults(item)}
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-text">Внешние источники не вернули данных для отображения</p>
            )}
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="section-title">Извлеченные сигналы</div>
                <div className="panel-subtitle">
                  Отдельно показаны сигналы из исходного ответа и из ответа на перефразированный запрос
                </div>
              </div>
            </div>

            <div className="detail-block signal-profile-section">
              <div className="detail-block-title">Сигналы в исходном ответе</div>
              {renderSignalGroups(answerSignals)}
            </div>

            <div className="detail-block signal-profile-section signal-profile-secondary">
              <div className="detail-block-title">Сигналы в ответе на перефразированный запрос</div>
              {renderSignalGroups(paraphrasedSignals)}
            </div>

            <div className="signal-card signal-consistency-card">
              <div className="signal-title">Согласованность сигналов между ответами</div>
              <div className="signal-metric">
                {formatPercent(
                  1 - (consistencySignals.signal_inconsistency_risk ?? 0)
                )}
              </div>

              <div className="signal-submetrics">
                {availableSignalMetrics.length ? (
                  availableSignalMetrics.map((metric) => (
                    <span key={metric.key}>
                      {metric.label}: {formatScore(metric.value)}
                    </span>
                  ))
                ) : (
                  <span>Сравнимые сигналы отсутствуют</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <aside className="result-side">
          <div className="panel sticky-panel">
            <div className="panel-header inspector-panel-header">
              <div className="inspector-heading-block">
                <div className="section-title">Инспектор предложения</div>
                {selectedSentence ? (
                  <span className="detail-index inspector-index-inline">
                    Предложение #{selectedSentence.sentence_index + 1}
                  </span>
                ) : null}
              </div>

              {selectedSentence ? (
                <span
                  className={`detail-score inspector-score-inline ${getScoreClass(
                    selectedSentence.hallucination_probability
                  )}`}
                >
                  {formatPercent(selectedSentence.hallucination_probability)}
                </span>
              ) : null}
            </div>

            {selectedSentence ? (
              <div className="sentence-detail">

                <div className="detail-sentence-card">
                  {selectedSentence.sentence}
                </div>

                <div className="detail-meta-grid">
                  <div className="detail-meta-item">
                    <div className="detail-meta-label">Тип</div>
                    <div className="detail-meta-value">
                      <span className="type-tag">
                        {prettifyLabel(selectedSentence.hallucination_type)}
                      </span>
                    </div>
                  </div>

                  <div className="detail-meta-item">
                    <div className="detail-meta-label">Статус внешней проверки</div>
                    <div className="detail-meta-value">
                      <span
                        className={getStatusClass(
                          selectedSentence.verification_status
                        )}
                      >
                        {prettifyLabel(selectedSentence.verification_status)}
                      </span>
                    </div>
                  </div>

                  <div className="detail-meta-item">
                    <div className="detail-meta-label">Вероятная проблема</div>
                    <div className="detail-meta-value">
                      {selectedSentence.likely_issue ? "Да" : "Нет"}
                    </div>
                  </div>

                  <div className="detail-meta-item">
                    <div className="detail-meta-label">Диапазон в тексте</div>
                    <div className="detail-meta-value mono">
                      {selectedSentence.start_char}–{selectedSentence.end_char}
                    </div>
                  </div>
                </div>

                <div className="detail-block">
                  <div className="detail-block-title">Пояснение</div>
                  <p className="detail-paragraph">{selectedSentence.explanation}</p>
                </div>

                <div className="detail-block">
                  <div className="detail-block-title">Связанные утверждения</div>
                  {selectedSentence.matched_claims?.length ? (
                    <div className="claim-list">
                      {selectedSentence.matched_claims.map((claim, index) => (
                        <div key={index} className="claim-chip">
                          {claim}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="muted-text">Связанные утверждения отсутствуют</p>
                  )}
                </div>

                <div className="detail-block">
                  <div className="detail-block-title">Доказательства</div>
                  {displayEvidenceItems(selectedSentence.evidence).length ? (
                    <div className="evidence-cards">
                      {displayEvidenceItems(selectedSentence.evidence).map((item, index) => (
                        <div key={index} className="evidence-card">
                          {cleanDisplayText(item)}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="muted-text">Доказательства отсутствуют</p>
                  )}
                </div>

                <div className="detail-block">
                  <div className="detail-block-title">Разбор утверждений</div>
                  {selectedClaims.length ? (
                    <div className="claim-cards">
                      {selectedClaims.map((claim, index) => (
                        <div key={index} className="claim-card">
                          <div className="claim-card-top">
                            <span className="claim-card-title">
                              Утверждение #{index + 1}
                            </span>
                            <span
                              className={`claim-risk ${getScoreClass(
                                claim.risk_score
                              )}`}
                            >
                              {formatPercent(claim.risk_score)}
                            </span>
                          </div>

                          <div className="claim-card-text">{claim.claim_text}</div>

                          <div className="claim-card-tags">
                            <span className="mini-tag">
                              {prettifyLabel(claim.hallucination_type)}
                            </span>
                            <span className={getStatusClass(claim.verification_status)}>
                              {prettifyLabel(claim.verification_status)}
                            </span>
                          </div>

                          <p className="claim-card-expl">{claim.explanation}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="muted-text">Разбор утверждений недоступен</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="muted-text">
                Выберите предложение, чтобы посмотреть разбор.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ResultView;