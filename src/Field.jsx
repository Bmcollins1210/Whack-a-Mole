import { useGame } from "./GameContext";

export default function Field() {
  const { field, whack } = useGame();

  return (
    <ul className="field">
      {field.map((isMole, index) => (
        <li key={index}>
          <button
            className={isMole ? "hole mole" : "hole"}
            disabled={!isMole}
            onClick={whack}
            aria-label={isMole ? "Whack mole" : "Empty hole"}
          />
        </li>
      ))}
    </ul>
  );
}
