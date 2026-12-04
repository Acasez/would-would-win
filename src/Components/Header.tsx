interface HeaderProps {
  setMode: React.Dispatch<React.SetStateAction<"elo" | "vs">>;
  mode: "elo" | "vs";
}

export default function Header({ setMode, mode }: HeaderProps) {
  return (
    <div className="bg-bg-obsidian flex w-full text-white justify-center gap-10">
      <button
        onClick={() => setMode("elo")}
        aria-pressed={mode === "elo"}
        className={`p-2 rounded-lg cursor-pointer bg-bg-obsidian ${
          mode === "elo" ? " text-aquamarine" : "text-white"
        }`}
      >
        ELO Mode
      </button>
      <h1 className="text-center text-2xl underline my-2">⚔️ Who Would Win?</h1>

      <button
        onClick={() => setMode("vs")}
        aria-pressed={mode === "vs"}
        className={`p-2 rounded-lg cursor-pointer bg-bg-obsidian ${
          mode === "vs" ? " text-aquamarine" : "text-white"
        }`}
      >
        VS Mode
      </button>
    </div>
  );
}
