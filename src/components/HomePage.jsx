import { useAuth } from "../context/AuthContext";

const pipeline = [
  ["01", "Запрос", "Пользователь выбирает модель и вводит текст запроса"],
  ["02", "Ответ модели", "Система получает ответ от модели и делит его на предложения"],
  ["03", "Утверждения", "Из текста выделяются факты для проверки"],
  ["04", "Проверки", "Запускаются внутренние и внешние проверки"],
  ["05", "Отчет", "Формируется подробный разбор ответа на наличие галлюцинаций"],
];

function HomePage({ setPage }) {
  const { isAuthenticated } = useAuth();

  return (
    <section className="home-page">
      <div className="home-document">
        <div className="home-main">
          <div>
            <h1>Анализ галлюцинаций LLM</h1>
            <p>
              Инструмент для проверки ответов языковых моделей: выделение утверждений, внутренние проверки,
              сопоставление с внешними источниками, подробный отчет по каждому фрагменту
            </p>
          </div>

          <div className="hero-actions">
            <button className="button hero-button" type="button" onClick={() => setPage("analyze")}>
              Начать проверку
            </button>
            <button
              className="ghost-button hero-button-secondary"
              type="button"
              onClick={() => setPage(isAuthenticated ? "history" : "auth-login")}
            >
              {isAuthenticated ? "Открыть архив" : "Войти"}
            </button>
          </div>
        </div>

        <div className="home-side pipeline-panel">
          {pipeline.map(([number, title, description]) => (
            <div className="side-row pipeline-row" key={number}>
              <span>{number}</span>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <h3>Сохранение</h3>
          <p>Результаты проверок сохраняются в личном архиве. Можно вернуться к ним позже и сравнить результаты запусков</p>
        </div>
        <div className="feature-card">
          <h3>Фильтрация результатов</h3>
          <p>Фильтры в архиве помогают быстро находить нужные результаты по параметрам отчета, модели и другим признакам</p>
        </div>
        <div className="feature-card">
          <h3>Гостевой режим</h3>
          <p>Проверку можно запустить без входа в профиль, но в этом случае результат не будет сохранен в архив</p>
        </div>
      </div>
    </section>
  );
}

export default HomePage;
