import { useState, useRef, useEffect } from "react";
import modelsData from "../data/models.json";

function ModelSelector({
  selectedModel,
  setSelectedModel,
  label = "Выберите модель для проверки",
  placeholder = "Выберете модель",
  allowEmpty = false,
  emptyLabel = "Все модели",
}) {
  const [open, setOpen] = useState(false);
  const selectRef = useRef(null);

  const selected = modelsData.models.find((m) => m.id === selectedModel);

  const handleSelect = (id) => {
    setSelectedModel(id);
    setOpen(false);
  };

  const options = allowEmpty
    ? [{ id: "", name: emptyLabel }, ...modelsData.models]
    : modelsData.models;

  const displayValue = selected ? selected.name : allowEmpty && !selectedModel ? emptyLabel : placeholder;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div>
      {label ? <label>{label}</label> : null}

      <div className="custom-select" ref={selectRef}>
        <button
          type="button"
          className={`select-selected ${open ? "active" : ""} ${selected ? "select-has-value" : "select-is-placeholder"}`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {displayValue}
        </button>

        {open && (
          <div className="select-items">
            {!allowEmpty && (
              <div className="select-item select-item-placeholder" aria-disabled="true">
                {placeholder}
              </div>
            )}

            {options.map((model) => (
              <button
                type="button"
                key={model.id || "empty-model"}
                className={`select-item ${model.id === selectedModel ? "selected" : ""}`}
                onClick={() => handleSelect(model.id)}
              >
                {model.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ModelSelector;
