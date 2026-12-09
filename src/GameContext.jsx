import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

const NUM_HOLES = 9;
const TIME_LIMIT = 15;

const GameContext = createContext();

export function GameProvider({ children }) {
  const [field, setField] = useState(makeField);
  const [score, setScore] = useState(0);
  const [highScores, setHighScores] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(TIME_LIMIT);

  const timer = useRef(null);

  // Start a new game
  function start() {
    clearInterval(timer.current);

    setScore(0);
    setTime(TIME_LIMIT);
    setField(makeField());
    setPlaying(true);

    timer.current = setInterval(() => {
      setTime((previousTime) => Math.max(0, previousTime - 1));
    }, 1000);
  }

  // Move the mole and increase the score
  function whack() {
    if (!playing || time === 0) {
      return;
    }

    setField(makeField(field));
    setScore((previousScore) => previousScore + 1);
  }

  // Stop the game and save the score
  const stop = useCallback(() => {
    if (!playing) {
      return;
    }

    clearInterval(timer.current);
    timer.current = null;

    setPlaying(false);
    setTime(TIME_LIMIT);

    setHighScores((previousScores) => {
      const updatedScores = [...previousScores, score];

      updatedScores.sort((a, b) => b - a);

      return updatedScores.slice(0, 5);
    });
  }, [playing, score]);

  // End the game when time reaches zero
  useEffect(() => {
    if (playing && time === 0) {
      stop();
    }
  }, [playing, time, stop]);

  // Clean up the timer
  useEffect(() => {
    return () => clearInterval(timer.current);
  }, []);

  const value = {
    field,
    score,
    highScores,
    playing,
    time,
    whack,
    start,
    stop,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

// Custom hook for accessing game context
export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error("Game context must be used within GameProvider.");
  }

  return context;
}

// Generate a new playing field
function makeField(previousField = []) {
  const previousMole = previousField.indexOf(true);

  let moleIndex = Math.floor(Math.random() * NUM_HOLES);

  while (moleIndex === previousMole) {
    moleIndex = Math.floor(Math.random() * NUM_HOLES);
  }

  const newField = Array(NUM_HOLES).fill(false);

  newField[moleIndex] = true;

  return newField;
}
