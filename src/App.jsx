import { useEffect, useState } from "react";
import { themes, levels } from "./data";

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function createCards(theme, level) {
  const numberOfPairs = levels[level].pairs;
  const selectedImages = themes[theme].slice(0, numberOfPairs);

  const cards = selectedImages.flatMap((symbol, index) => [
    {
      id: `${index}-a`,
      symbol,
      matched: false
    },
    {
      id: `${index}-b`,
      symbol,
      matched: false
    }
  ]);

  return shuffleArray(cards);
}

function App() {
  const [screen, setScreen] = useState("home");

  const [level, setLevel] = useState("debutant");
  const [theme, setTheme] = useState("animaux");
  const [modeCalme, setModeCalme] = useState(false);

  const [cards, setCards] = useState([]);
  const [selectedCards, setSelectedCards] = useState([]);
  const [message, setMessage] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [errors, setErrors] = useState(0);
  const [matches, setMatches] = useState(0);

  const [startTime, setStartTime] = useState(null);
  const [finalTime, setFinalTime] = useState(0);

  function startGame() {
    const newCards = createCards(theme, level);

    setCards(newCards);
    setSelectedCards([]);
    setMessage(modeCalme ? "Prenez votre temps." : "Bonne chance !");
    setAttempts(0);
    setErrors(0);
    setMatches(0);
    setStartTime(Date.now());
    setFinalTime(0);
    setScreen("game");
  }

  function handleCardClick(card) {
    if (
      selectedCards.length === 2 ||
      selectedCards.find((c) => c.id === card.id) ||
      card.matched
    ) {
      return;
    }

    const newSelected = [...selectedCards, card];
    setSelectedCards(newSelected);

    if (newSelected.length === 2) {
      setAttempts((prev) => prev + 1);

      const [firstCard, secondCard] = newSelected;

      if (firstCard.symbol === secondCard.symbol) {
        setMessage(modeCalme ? "Bonne paire trouvée." : "Bravo ! Bonne réponse !");

        setCards((prevCards) =>
          prevCards.map((c) =>
            c.symbol === firstCard.symbol ? { ...c, matched: true } : c
          )
        );

        setMatches((prev) => prev + 1);

        setTimeout(() => {
          setSelectedCards([]);
        }, 700);
      } else {
        setMessage(
          modeCalme
            ? "Ce n’est pas la bonne paire. Essayez encore."
            : "Essaie encore !"
        );

        setErrors((prev) => prev + 1);

        setTimeout(() => {
          setSelectedCards([]);
        }, 900);
      }
    }
  }

  useEffect(() => {
    const totalPairs = levels[level].pairs;

    if (screen === "game" && matches === totalPairs) {
      const timeUsed = Math.floor((Date.now() - startTime) / 1000);
      setFinalTime(timeUsed);

      setTimeout(() => {
        setScreen("result");
      }, 900);
    }
  }, [matches, level, screen, startTime]);

  function resetToHome() {
    setScreen("home");
  }

  function replayGame() {
    startGame();
  }

  return (
    <div className={modeCalme ? "app calm" : "app"}>
      {screen === "home" && (
        <section className="home-screen">
          <div className="hero">
            <p className="tag">Jeu de mémoire interactif</p>
            <h1>MémoMission</h1>
            <p className="description">
              Testez votre mémoire en retrouvant les paires cachées.
              Choisissez un niveau, un thème et commencez la mission.
            </p>
          </div>

          <div className="settings-card">
            <h2>Configuration du jeu</h2>

            <div className="form-group">
              <label>Niveau</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="debutant">Débutant</option>
                <option value="intermediaire">Intermédiaire</option>
                <option value="avance">Avancé</option>
              </select>
            </div>

            <div className="form-group">
              <label>Thème</label>
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                <option value="animaux">Animaux</option>
                <option value="nature">Nature</option>
                <option value="objets">Objets</option>
              </select>
            </div>

            <div className="checkbox-row">
              <input
                type="checkbox"
                id="modeCalme"
                checked={modeCalme}
                onChange={(e) => setModeCalme(e.target.checked)}
              />
              <label htmlFor="modeCalme">Activer le mode calme</label>
            </div>

            <button className="primary-btn" onClick={startGame}>
              Commencer
            </button>
          </div>
        </section>
      )}

      {screen === "game" && (
        <section className="game-screen">
          <header className="game-header">
            <div>
              <p className="tag">Mission en cours</p>
              <h1>MémoMission</h1>
            </div>

            <button className="secondary-btn" onClick={resetToHome}>
              Quitter
            </button>
          </header>

          <div className="stats-bar">
            <div>
              <span>Niveau</span>
              <strong>{levels[level].label}</strong>
            </div>

            <div>
              <span>Thème</span>
              <strong>{theme}</strong>
            </div>

            <div>
              <span>Essais</span>
              <strong>{attempts}</strong>
            </div>

            <div>
              <span>Erreurs</span>
              <strong>{errors}</strong>
            </div>

            <div>
              <span>Paires</span>
              <strong>
                {matches}/{levels[level].pairs}
              </strong>
            </div>
          </div>

          <p className="feedback">{message}</p>

          <div className={`card-grid ${level}`}>
            {cards.map((card) => {
              const isOpen =
                card.matched || selectedCards.find((c) => c.id === card.id);

              return (
                <button
                  key={card.id}
                  className={`memory-card ${isOpen ? "open" : ""}`}
                  onClick={() => handleCardClick(card)}
                  aria-label={isOpen ? `Carte ${card.symbol}` : "Carte cachée"}
                >
                  <span>{isOpen ? card.symbol : "?"}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {screen === "result" && (
        <section className="result-screen">
          <div className="result-card">
            <p className="tag">Mission terminée</p>
            <h1>Bravo !</h1>

            <p className="description">
              Vous avez terminé le jeu de mémoire avec succès.
            </p>

            <div className="result-stats">
              <div>
                <span>Niveau joué</span>
                <strong>{levels[level].label}</strong>
              </div>

              <div>
                <span>Thème choisi</span>
                <strong>{theme}</strong>
              </div>

              <div>
                <span>Nombre d’essais</span>
                <strong>{attempts}</strong>
              </div>

              <div>
                <span>Nombre d’erreurs</span>
                <strong>{errors}</strong>
              </div>

              <div>
                <span>Temps utilisé</span>
                <strong>{finalTime} secondes</strong>
              </div>
            </div>

            <div className="button-row">
              <button className="primary-btn" onClick={replayGame}>
                Rejouer
              </button>

              <button className="secondary-btn" onClick={resetToHome}>
                Changer les options
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;