import type { Modes } from "../types/Modes";

interface HeaderProps {
  setMode: React.Dispatch<React.SetStateAction<Modes>>;
  mode: Modes;
}

export default function Header({ setMode, mode }: HeaderProps) {
  return (
    <div className="bg-bg-obsidian flex w-full text-white justify-center gap-10">
      <button
        onClick={() => setMode("Elo")}
        aria-pressed={mode === "Elo"}
        className={`p-2 rounded-lg cursor-pointer bg-bg-obsidian ${
          mode === "Elo" ? " text-aquamarine" : "text-white"
        }`}
      >
        ELO Mode
      </button>
      <h1 className="text-center text-2xl underline my-2">⚔️ Who Would Win?</h1>

      <button
        onClick={() => setMode("Vs")}
        aria-pressed={mode === "Vs"}
        className={`p-2 rounded-lg cursor-pointer bg-bg-obsidian ${
          mode === "Vs" ? " text-aquamarine" : "text-white"
        }`}
      >
        VS Mode
      </button>
    </div>
  );
}
