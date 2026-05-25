import { useEffect, useMemo, useRef, useState } from "react";

const taskOptions = [
  ["factual_qa", "Фактологический вопрос"],
  ["reasoning", "Рассуждение"],
  ["summarization", "Краткий пересказ"],
  ["creative", "Творческий запрос"],
  ["code", "Код"],
  ["opinion", "Мнение"],
  ["general", "Общий запрос"],
];

const hallucinationOptions = [
  ["factual_error", "Фактическая ошибка"],
  ["logical_inconsistency", "Логическое противоречие"],
  ["fabricated_source_or_entity", "Выдуманная сущность"],
  ["overclaim_or_overconfidence", "Излишняя уверенность"],
  ["unverifiable_or_uncertain", "Непроверяемое или неопределенное"],
];

const statusOptions = [
  ["supported", "Подтверждено"],
  ["unsupported", "Не подтверждено"],
  ["contradicted", "Противоречит"],
];

const riskOptions = [
  ["true", "Риск обнаружен"],
  ["false", "Ответ выглядит стабильным"],
];

const sourceOptions = [
  ["true", "Есть источники"],
  ["false", "Нет источников"],
];

const modelOptions = [
  ["llama3", "LLaMA 3"],
  ["mistral", "Mistral"],
  ["phi3", "Phi-3"],
];

const sortOptions = [
  ["created_at", "по дате"],
  ["overall_probability", "по вероятности"],
  ["confidence", "по уверенности"],
  ["external_sources_count", "по количеству источников"],
  ["claim_count", "по числу утверждений"],
  ["sentence_count", "по числу предложений"],
  ["supported_claims_count", "по числу подтвержденных предложений"],
  ["unsupported_claims_count", "по числу неподтвержденных предложений"],
  ["contradicted_claims_count", "по числу противоречивых предложений"],
];

const orderOptions = [
  ["desc", "Сначала больше"],
  ["asc", "Сначала меньше"],
];

const monthNames = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function normalizeArray(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  return String(value).split(",").map((item) => item.trim()).filter(Boolean);
}

function formatSelected(options = [], value, placeholder, multi) {
  const safeOptions = Array.isArray(options) ? options : [];
  const values = normalizeArray(value);
  if (!multi) {
    const found = safeOptions.find(([optionValue]) => optionValue === value);
    return found?.[1] || placeholder;
  }

  if (!values.length) return placeholder;
  if (values.length === 1) {
    const found = safeOptions.find(([optionValue]) => optionValue === values[0]);
    return found?.[1] || values[0];
  }

  return `Выбрано: ${values.length}`;
}

function useOutsideClose(ref, onClose) {
  useEffect(() => {
    const handle = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose();
    };

    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [ref, onClose]);
}

function FilterSelect({ label, value, onChange, options = [], placeholder = "Выберите", multi = false, hint, disabled = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const values = normalizeArray(value);
  const hasValue = multi ? values.length > 0 : Boolean(value);

  useOutsideClose(ref, () => setOpen(false));

  const toggleMulti = (optionValue) => {
    if (!multi) {
      onChange(optionValue);
      setOpen(false);
      return;
    }

    if (values.includes(optionValue)) {
      onChange(values.filter((item) => item !== optionValue));
    } else {
      onChange([...values, optionValue]);
    }
  };

  const clear = (event) => {
    event.stopPropagation();
    onChange(multi ? [] : "");
  };

  return (
    <div className="filter-field custom-filter-field" ref={ref}>
      <span className="filter-label-row">
        <span>{label}</span>
        {hint ? (
          <span className="filter-info" tabIndex={0} aria-label={hint}>
            i
            <span className="filter-info-tooltip">{hint}</span>
          </span>
        ) : null}
      </span>

      <button
        type="button"
        className={`select-selected filter-custom-select ${open ? "active" : ""} ${hasValue ? "select-has-value" : "select-is-placeholder"}`}
        onClick={() => {
          if (!disabled) setOpen((current) => !current);
        }}
        disabled={disabled}
      >
        <span>{formatSelected(options, value, placeholder, multi)}</span>
        {hasValue ? (
          <span className="filter-clear" onClick={clear} aria-label="Очистить">
            ×
          </span>
        ) : null}
      </button>

      {open && (
        <div className="select-items filter-select-items">
          <div className="select-item select-item-placeholder">{placeholder}</div>

          {(Array.isArray(options) ? options : []).map(([optionValue, optionLabel]) => {
            const selected = multi ? values.includes(optionValue) : value === optionValue;

            return (
              <button
                type="button"
                key={optionValue}
                className={`select-item filter-select-item ${selected ? "selected" : ""}`}
                onClick={() => toggleMulti(optionValue)}
              >
                {multi ? <span className={`filter-check ${selected ? "filter-check-active" : ""}`} /> : null}
                <span>{optionLabel}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}


function CalendarMiniSelect({ value, onChange, options, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find(([optionValue]) => String(optionValue) === String(value));
  const displayValue = selected?.[1] || "";

  useOutsideClose(ref, () => setOpen(false));

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <div className="calendar-mini-select custom-select" ref={ref}>
      <button
        type="button"
        className={`select-selected filter-custom-select select-has-value ${open ? "active" : ""}`}
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{displayValue}</span>
      </button>

      {open && (
        <div className="select-items filter-select-items calendar-mini-select-items">
          {options.map(([optionValue, optionLabel]) => (
            <button
              type="button"
              key={optionValue}
              className={`select-item filter-select-item ${String(optionValue) === String(value) ? "selected" : ""}`}
              onClick={() => handleSelect(optionValue)}
            >
              <span>{optionLabel}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function RangeField({ label, minValue, maxValue, onMinChange, onMaxChange, placeholderMin = "От", placeholderMax = "До", step, min, max }) {
  return (
    <div className="filter-field range-field">
      <span className="filter-label-row">
        <span>{label}</span>
      </span>
      <div className="range-inputs">
        <input
          className={`input ${minValue ? "filter-has-value" : "filter-is-placeholder"}`}
          type="number"
          min={min}
          max={max}
          step={step}
          value={minValue}
          onChange={(event) => onMinChange(event.target.value)}
          placeholder={placeholderMin}
        />
        <span className="range-divider">—</span>
        <input
          className={`input ${maxValue ? "filter-has-value" : "filter-is-placeholder"}`}
          type="number"
          min={min}
          max={max}
          step={step}
          value={maxValue}
          onChange={(event) => onMaxChange(event.target.value)}
          placeholder={placeholderMax}
        />
      </div>
    </div>
  );
}


function decimalToPercentInput(value) {
  if (value === "" || value === null || value === undefined) return "";

  const number = Number(value);
  if (!Number.isFinite(number)) return "";

  return String(Math.round(number * 100));
}

function percentInputToDecimal(value) {
  if (value === "" || value === null || value === undefined) return "";

  const number = Number(value);
  if (!Number.isFinite(number)) return "";

  const clamped = Math.min(100, Math.max(0, number));
  return String(clamped / 100);
}

function PercentRangeField({ label, minValue, maxValue, onMinChange, onMaxChange }) {
  return (
    <RangeField
      label={label}
      minValue={decimalToPercentInput(minValue)}
      maxValue={decimalToPercentInput(maxValue)}
      onMinChange={(value) => onMinChange(percentInputToDecimal(value))}
      onMaxChange={(value) => onMaxChange(percentInputToDecimal(value))}
      placeholderMin="От, %"
      placeholderMax="До, %"
      step="1"
      min="0"
      max="100"
    />
  );
}

function TextField({ label, value, onChange, placeholder = "", wide = false }) {
  return (
    <label className={`filter-field ${wide ? "wide-filter" : ""}`}>
      <span className="filter-label-row">
        <span>{label}</span>
      </span>
      <input
        className={`input ${value ? "filter-has-value" : "filter-is-placeholder"}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function toDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateValue(value) {
  if (!value) return new Date();
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function clampDatePart(value, min, max, length) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, length);
  if (!digits) return "";

  const number = Number(digits);
  if (!Number.isFinite(number)) return "";

  if (digits.length === length) {
    return String(Math.min(max, Math.max(min, number))).padStart(length, "0");
  }

  return digits;
}

function CalendarField({ label, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => parseDateValue(value));
  const ref = useRef(null);
  const hasValue = Boolean(value);

  const parsed = value ? parseDateValue(value) : null;
  const [manualYear, setManualYear] = useState(parsed ? String(parsed.getFullYear()) : "");
  const [manualMonth, setManualMonth] = useState(parsed ? String(parsed.getMonth() + 1).padStart(2, "0") : "");
  const [manualDay, setManualDay] = useState(parsed ? String(parsed.getDate()).padStart(2, "0") : "");

  useOutsideClose(ref, () => setOpen(false));

  useEffect(() => {
    if (!value) {
      setManualYear("");
      setManualMonth("");
      setManualDay("");
      return;
    }

    const next = parseDateValue(value);
    setViewDate(next);
    setManualYear(String(next.getFullYear()));
    setManualMonth(String(next.getMonth() + 1).padStart(2, "0"));
    setManualDay(String(next.getDate()).padStart(2, "0"));
  }, [value]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const result = [];

    for (let item = currentYear + 2; item >= currentYear - 10; item -= 1) {
      result.push(item);
    }

    return result;
  }, []);

  const cells = useMemo(() => {
    const result = [];

    for (let i = 0; i < startOffset; i += 1) {
      result.push(null);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      result.push(new Date(year, month, day));
    }

    while (result.length % 7 !== 0) {
      result.push(null);
    }

    return result;
  }, [startOffset, daysInMonth, year, month]);

  const shiftMonth = (delta) => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const chooseDate = (date) => {
    onChange(toDateValue(date));
    setOpen(false);
  };

  const clear = (event) => {
    event.stopPropagation();
    onChange("");
  };

  const applyManualDate = (nextYear, nextMonth, nextDay) => {
    if (nextYear.length !== 4 || nextMonth.length !== 2 || nextDay.length !== 2) return;

    const yearNumber = Number(nextYear);
    const monthNumber = Number(nextMonth);
    const dayNumber = Number(nextDay);
    const maxDay = new Date(yearNumber, monthNumber, 0).getDate();
    const safeDay = Math.min(maxDay, Math.max(1, dayNumber));
    const next = new Date(yearNumber, monthNumber - 1, safeDay);

    onChange(toDateValue(next));
    setViewDate(next);
  };

  const updateManualYear = (rawValue) => {
    const next = String(rawValue || "").replace(/\D/g, "").slice(0, 4);
    setManualYear(next);
    applyManualDate(next, manualMonth, manualDay);
  };

  const updateManualMonth = (rawValue) => {
    const next = clampDatePart(rawValue, 1, 12, 2);
    setManualMonth(next);
    applyManualDate(manualYear, next, manualDay);
  };

  const updateManualDay = (rawValue) => {
    const next = clampDatePart(rawValue, 1, 31, 2);
    setManualDay(next);
    applyManualDate(manualYear, manualMonth, next);
  };

  return (
    <div className="filter-field calendar-field" ref={ref}>
      <span className="filter-label-row">
        <span>{label}</span>
      </span>

      <button
        type="button"
        className={`select-selected filter-custom-select ${open ? "active" : ""} ${hasValue ? "select-has-value" : "select-is-placeholder"}`}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{value || placeholder}</span>
        {hasValue ? (
          <span className="filter-clear" onClick={clear} aria-label="Очистить">
            ×
          </span>
        ) : null}
      </button>

      {open && (
        <div className="calendar-popover calendar-popover-up">
          <div className="calendar-manual-row">
            <label>
              <span>Год</span>
              <input
                className="input"
                value={manualYear}
                onChange={(event) => updateManualYear(event.target.value)}
                placeholder="ГГГГ"
                inputMode="numeric"
              />
            </label>
            <label>
              <span>Месяц</span>
              <input
                className="input"
                value={manualMonth}
                onChange={(event) => updateManualMonth(event.target.value)}
                placeholder="ММ"
                inputMode="numeric"
              />
            </label>
            <label>
              <span>День</span>
              <input
                className="input"
                value={manualDay}
                onChange={(event) => updateManualDay(event.target.value)}
                placeholder="ДД"
                inputMode="numeric"
              />
            </label>
          </div>

          <div className="calendar-head calendar-head-selects">
            <button type="button" onClick={() => shiftMonth(-1)}>‹</button>
            <div className="calendar-month-year-selects">
              <CalendarMiniSelect
                value={String(month)}
                onChange={(nextMonth) => setViewDate(new Date(year, Number(nextMonth), 1))}
                options={monthNames.map((monthName, index) => [String(index), monthName])}
                ariaLabel="Выберите месяц"
              />
              <CalendarMiniSelect
                value={String(year)}
                onChange={(nextYear) => setViewDate(new Date(Number(nextYear), month, 1))}
                options={yearOptions.map((yearItem) => [String(yearItem), String(yearItem)])}
                ariaLabel="Выберите год"
              />
            </div>
            <button type="button" onClick={() => shiftMonth(1)}>›</button>
          </div>

          <div className="calendar-week">
            {weekDays.map((day) => <span key={day}>{day}</span>)}
          </div>

          <div className="calendar-grid">
            {cells.map((date, index) => {
              const currentValue = date ? toDateValue(date) : "";
              const active = value && currentValue === value;

              return (
                <button
                  type="button"
                  key={`${currentValue}-${index}`}
                  className={`calendar-day ${active ? "calendar-day-active" : ""}`}
                  disabled={!date}
                  onClick={() => date && chooseDate(date)}
                >
                  {date ? date.getDate() : ""}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function DateRangeField({ label, fromValue, toValue, onFromChange, onToChange }) {
  return (
    <div className="filter-field date-range-field">
      <span className="filter-label-row">
        <span>{label}</span>
      </span>
      <div className="date-range-inputs">
        <CalendarField
          label=""
          value={fromValue}
          onChange={onFromChange}
          placeholder="Дата от"
        />
        <span className="range-divider">—</span>
        <CalendarField
          label=""
          value={toValue}
          onChange={onToChange}
          placeholder="Дата до"
        />
      </div>
    </div>
  );
}


function isDateAfter(left, right) {
  if (!left || !right) return false;
  return new Date(`${left}T00:00:00`).getTime() > new Date(`${right}T00:00:00`).getTime();
}

function HistoryFilters({ open, filters, setFilters, onApply, onReset, onClose, loading }) {
  const update = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const updateDateFrom = (value) => {
    setFilters((current) => {
      const next = { ...current, created_from: value };

      if (value && current.created_to && isDateAfter(value, current.created_to)) {
        next.created_to = value;
      }

      return next;
    });
  };

  const updateDateTo = (value) => {
    setFilters((current) => {
      const next = { ...current, created_to: value };

      if (value && current.created_from && isDateAfter(current.created_from, value)) {
        next.created_from = value;
      }

      return next;
    });
  };

  if (!open) return null;

  const hasInvalidSort = Boolean(filters.sort_by && !filters.sort_order);
  const hasInvalidDate = isDateAfter(filters.created_from, filters.created_to);

  const submit = (event) => {
    event.preventDefault();

    if (hasInvalidSort || hasInvalidDate) return;

    onApply();
    onClose();
  };

  return (
    <div className="modal-layer" role="dialog" aria-modal="true">
      <button className="modal-backdrop" type="button" onClick={onClose} aria-label="Закрыть фильтры" />

      <form className="filter-modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <h2>Фильтры проверок</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>

        <div className="filter-section">
          <h3>Основное</h3>
          <div className="filter-grid">
            <TextField
              label="Поиск"
              value={filters.q}
              onChange={(value) => update("q", value)}
              placeholder="Поиск по запросу или ответу"
              wide
            />

            <FilterSelect
              label="Модель"
              value={filters.model}
              onChange={(value) => update("model", value)}
              options={modelOptions}
              placeholder="Выберите модель"
              multi
            />

            <FilterSelect
              label="Тип задачи"
              value={filters.task_type}
              onChange={(value) => update("task_type", value)}
              options={taskOptions}
              placeholder="Выберите тип"
              multi
            />

            <FilterSelect
              label="Тип ошибки"
              value={filters.hallucination_type}
              onChange={(value) => update("hallucination_type", value)}
              options={hallucinationOptions}
              placeholder="Выберите тип"
              multi
            />

            <FilterSelect
              label="Статус внешней проверки"
              value={filters.verification_status}
              onChange={(value) => update("verification_status", value)}
              options={statusOptions}
              placeholder="Выберите статус"
              multi
              hint="Статус внешней проверки для предложений: найдено подтверждение, источники не найдены или найдено противоречие"
            />

            <FilterSelect
              label="Итоговый риск"
              value={filters.hallucination_detected}
              onChange={(value) => update("hallucination_detected", value)}
              options={riskOptions}
              placeholder="Все проверки"
            />

            <FilterSelect
              label="Источники"
              value={filters.has_external_sources}
              onChange={(value) => update("has_external_sources", value)}
              options={sourceOptions}
              placeholder="Все"
            />
          </div>
        </div>

        <div className="filter-section">
          <h3>Диапазоны</h3>
          <div className="filter-grid range-filter-grid">
            <PercentRangeField
              label="Вероятность, %"
              minValue={filters.probability_min}
              maxValue={filters.probability_max}
              onMinChange={(value) => update("probability_min", value)}
              onMaxChange={(value) => update("probability_max", value)}
            />
            <PercentRangeField
              label="Уверенность, %"
              minValue={filters.confidence_min}
              maxValue={filters.confidence_max}
              onMinChange={(value) => update("confidence_min", value)}
              onMaxChange={(value) => update("confidence_max", value)}
            />
            <RangeField
              label="Количество источников"
              minValue={filters.external_sources_min}
              maxValue={filters.external_sources_max}
              onMinChange={(value) => update("external_sources_min", value)}
              onMaxChange={(value) => update("external_sources_max", value)}
              min="0"
            />
            <RangeField
              label="Количество утверждений"
              minValue={filters.claim_count_min}
              maxValue={filters.claim_count_max}
              onMinChange={(value) => update("claim_count_min", value)}
              onMaxChange={(value) => update("claim_count_max", value)}
              min="0"
            />
            <RangeField
              label="Количество предложений"
              minValue={filters.sentence_count_min}
              maxValue={filters.sentence_count_max}
              onMinChange={(value) => update("sentence_count_min", value)}
              onMaxChange={(value) => update("sentence_count_max", value)}
              min="0"
            />
            <RangeField
              label="Количество подтвержденных предложений"
              minValue={filters.supported_claims_min}
              maxValue={filters.supported_claims_max}
              onMinChange={(value) => update("supported_claims_min", value)}
              onMaxChange={(value) => update("supported_claims_max", value)}
              min="0"
            />
            <RangeField
              label="Количество неподтвержденных предложений"
              minValue={filters.unsupported_claims_min}
              maxValue={filters.unsupported_claims_max}
              onMinChange={(value) => update("unsupported_claims_min", value)}
              onMaxChange={(value) => update("unsupported_claims_max", value)}
              min="0"
            />
            <RangeField
              label="Количество противоречивых предложений"
              minValue={filters.contradicted_claims_min}
              maxValue={filters.contradicted_claims_max}
              onMinChange={(value) => update("contradicted_claims_min", value)}
              onMaxChange={(value) => update("contradicted_claims_max", value)}
              min="0"
            />
          </div>
        </div>

        <div className="filter-section">
          <h3>Дата и порядок</h3>
          <div className="filter-grid">
            <DateRangeField
              label="Диапазон дат"
              fromValue={filters.created_from}
              toValue={filters.created_to}
              onFromChange={updateDateFrom}
              onToChange={updateDateTo}
            />
            <FilterSelect
              label="Сортировать по"
              value={filters.sort_by}
              onChange={(value) => {
                update("sort_by", value);
                if (!value) update("sort_order", "");
              }}
              options={sortOptions}
              placeholder="Выберите поле"
            />
            <FilterSelect
              label="Порядок"
              value={filters.sort_order}
              onChange={(value) => update("sort_order", value)}
              options={orderOptions}
              placeholder={filters.sort_by ? "Выберите направление" : "Сначала выберите сортировку"}
              disabled={!filters.sort_by}
            />
          </div>
        </div>
<div className="filter-actions modal-actions">
          <button className="button small-primary" type="submit" disabled={loading || hasInvalidSort || hasInvalidDate}>Применить</button>
          <button className="ghost-button" type="button" onClick={onReset} disabled={loading}>Сбросить</button>
        </div>
      </form>
    </div>
  );
}

export default HistoryFilters;
