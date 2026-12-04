import { useState, useEffect, useRef, useCallback } from "react";
import ControlsHint from "./Components/ControlsHint.tsx";
import CSVImportInstructions from "./Components/CSVImportInstructions.tsx";
import Leaderboard from "./Components/Leaderboard.tsx";
import BattleCard from "./Components/BattleCard.tsx";

export interface ICharacter {
  id: number;
  name: string;
  source: string;
  wins: number;
  losses: number;
  elo: number;
}

interface IMatchHistory {
  prevCharacters: ICharacter[];
  prevLeft: ICharacter;
  prevRight: ICharacter;
  winnerName: string;
  loserName: string;
}

const K_FACTOR = 48;
const MIN_ELO_BEFORE_DROPPING = 800;

function calculateNewElo(
  winnerId: number,
  loserId: number,
  characters: ICharacter[],
): ICharacter[] {
  const charCopy = [...characters];
  const winner = charCopy.find((c) => c.id === winnerId)!;
  const loser = charCopy.find((c) => c.id === loserId)!;

  const expectedWinner = 1 / (1 + Math.pow(10, (loser.elo - winner.elo) / 400));
  const expectedLoser = 1 / (1 + Math.pow(10, (winner.elo - loser.elo) / 400));

  winner.elo = Math.round(winner.elo + K_FACTOR * (1 - expectedWinner));
  loser.elo = Math.round(loser.elo + K_FACTOR * (0 - expectedLoser));

  return charCopy;
}

function parseCSV(
  csvContent: string,
): Omit<ICharacter, "wins" | "losses" | "elo">[] {
  const lines = csvContent.trim().split("\n");
  const dataLines = lines.slice(1);

  return dataLines
    .map((line) => {
      const fields: string[] = [];
      let current = "";
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          fields.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      fields.push(current.trim());

      const id = parseInt(fields[0]) || 0;
      const name = fields[1] || "Unknown";
      const source = fields[2] || "Unknown";

      return { id, name, source };
    })
    .filter((c) => c.id > 0);
}

export default function App() {
  const [characters, setCharacters] = useState<ICharacter[]>([]);
  const [leftChar, setLeftChar] = useState<ICharacter | null>(null);
  const [rightChar, setRightChar] = useState<ICharacter | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [lastMatch, setLastMatch] = useState<IMatchHistory | null>(null);
  const [topTenNotices, setTopTenNotices] = useState<
    {
      name: string;
      type: "in" | "out";
    }[]
  >([]);
  const [eloRemovalNotices, setEloRemovalNotices] = useState<string[]>([]);
  const topTenRef = useRef<number[]>([]); // Store IDs of previous top 10
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pickNewPair = useCallback(() => {
    if (characters.length < 2) return;

    let leftIndex, rightIndex;
    do {
      leftIndex = Math.floor(Math.random() * characters.length);
      rightIndex = Math.floor(Math.random() * characters.length);
    } while (leftIndex === rightIndex);

    setLeftChar(characters[leftIndex]);
    setRightChar(characters[rightIndex]);
  }, [characters]);

  useEffect(() => {
    const saved = localStorage.getItem("battleCharacters");
    let initialChars: ICharacter[];

    if (saved) {
      initialChars = JSON.parse(saved);
    } else {
      initialChars = [
        {
          id: 1,
          name: "Edward Elric",
          source: "Fullmetal Alchemist",
          wins: 0,
          losses: 0,
          elo: 1000,
        },
        {
          id: 2,
          name: "Lae'zel",
          source: "Baldur's Gate 3",
          wins: 0,
          losses: 0,
          elo: 1000,
        },
        {
          id: 3,
          name: "Corin Cadence",
          source: "Arcane Ascension",
          wins: 0,
          losses: 0,
          elo: 1000,
        },
        {
          id: 4,
          name: "Cassian Andor",
          source: "Andor",
          wins: 0,
          losses: 0,
          elo: 1000,
        },
      ];
    }

    setCharacters(initialChars);
  }, []);

  useEffect(() => {
    if (characters.length >= 2 && !loaded) {
      pickNewPair();
      setLoaded(true);
    }
  }, [characters]);

  useEffect(() => {
    if (characters.length > 0) {
      localStorage.setItem("battleCharacters", JSON.stringify(characters));
    }
  }, [characters]);

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const parsedData = parseCSV(content);

      if (parsedData.length === 0) {
        alert("No valid characters found in CSV!");
        return;
      }

      setCharacters((prev) => {
        // Keep characters with match history, drop untouched defaults
        const battledChars = prev.filter((c) => c.wins > 0 || c.losses > 0);

        const existingIds = new Set(battledChars.map((c) => c.id));
        const newCharacters: ICharacter[] = parsedData
          .filter((c) => !existingIds.has(c.id))
          .map((c) => ({ ...c, wins: 0, losses: 0, elo: 1000 }));

        const merged = [...battledChars, ...newCharacters];

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        const droppedCount = prev.length - battledChars.length;
        alert(
          `Imported ${newCharacters.length} character(s).\n` +
            `${droppedCount > 0 ? `Removed ${droppedCount} demo character(s) with no match history.` : ""}`,
        );
        return merged;
      });
    };

    reader.readAsText(file);
  };

  const triggerImport = () => {
    fileInputRef.current?.click();
  };

  const MIN_CHARS_FOR_TOP_TEN_NOTICES = 30;
  const updateTopTen = (updatedChars: ICharacter[]) => {
    const newSorted = [...updatedChars].sort((a, b) => b.elo - a.elo);
    const newTopTenIds = newSorted.slice(0, 10).map((c) => c.id);
    const prevTopTenIds = topTenRef.current;

    const entered = newTopTenIds.filter((id) => !prevTopTenIds.includes(id));
    const exited = prevTopTenIds.filter((id) => !newTopTenIds.includes(id));

    // Exit early if nothing changed
    if (entered.length === 0 && exited.length === 0) return;

    const notices: { name: string; type: "in" | "out" }[] = [
      ...entered.map((id) => ({
        name: updatedChars.find((c) => c.id === id)?.name || "",
        type: "in" as const,
      })),
      ...exited.map((id) => ({
        name: updatedChars.find((c) => c.id === id)?.name || "",
        type: "out" as const,
      })),
    ];

    setTopTenNotices(notices);
    topTenRef.current = newTopTenIds;
  };

  const handleVote = useCallback(
    (winnerId: number) => {
      if (!leftChar || !rightChar) return;

      // Clear any existing notices at start of vote
      setTopTenNotices([]);
      setEloRemovalNotices([]);

      const loserId = winnerId === leftChar.id ? rightChar.id : leftChar.id;
      const winner = characters.find((c) => c.id === winnerId)!;
      const loser = characters.find((c) => c.id === loserId)!;

      setLastMatch({
        prevCharacters: characters.map((c) => ({ ...c })),
        prevLeft: { ...leftChar },
        prevRight: { ...rightChar },
        winnerName: winner.name,
        loserName: loser.name,
      });

      const updatedChars = calculateNewElo(winnerId, loserId, characters);
      const winnersIndex = updatedChars.findIndex((c) => c.id === winnerId);
      const losersIndex = updatedChars.findIndex((c) => c.id === loserId);
      updatedChars[winnersIndex].wins++;
      updatedChars[losersIndex].losses++;

      // Check for characters below 800 ELO
      const removedCharacters: string[] = [];
      const filteredChars = updatedChars.filter((char) => {
        if (char.elo < MIN_ELO_BEFORE_DROPPING) {
          removedCharacters.push(char.name);
          return false;
        }
        return true;
      });

      if (removedCharacters.length > 0) {
        setEloRemovalNotices(removedCharacters);
      }

      if (filteredChars.length >= MIN_CHARS_FOR_TOP_TEN_NOTICES) {
        updateTopTen(filteredChars);
      }

      setCharacters([...filteredChars]);
      pickNewPair();
    },
    [leftChar, rightChar, characters, pickNewPair],
  );

  const handleUndo = useCallback(() => {
    if (!lastMatch) return;

    setCharacters(lastMatch.prevCharacters);
    setLeftChar(lastMatch.prevLeft);
    setRightChar(lastMatch.prevRight);
    setLastMatch(null);
  }, [lastMatch]);

  const resetData = () => {
    if (confirm("Are you sure? This will delete all battle history!")) {
      localStorage.removeItem("battleCharacters");
      window.location.reload();
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(characters, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "battle_characters.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Keyboard shortcuts: ← left, → right, ↑ undo, ↓ skip
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          if (leftChar) handleVote(leftChar.id);
          break;
        case "ArrowRight":
          e.preventDefault();
          if (rightChar) handleVote(rightChar.id);
          break;
        case "ArrowUp":
          e.preventDefault();
          handleUndo();
          break;
        case "ArrowDown":
          e.preventDefault();
          pickNewPair();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [leftChar, rightChar, handleVote, handleUndo, pickNewPair]);

  if (characters.length < 2 || !leftChar || !rightChar) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>Loading...</div>
    );
  }

  return (
    <div className="p-2 mx-5">
      <h1 className="text-center text-2xl underline mb-3">⚔️ Who Would Win?</h1>

      {/* Last Match Banner + Undo */}
      {lastMatch && (
        <div className="flex justify-center gap-1 p-1 mb-2 bg-amber-100 border-amber-300 border-2 rounded-2xl max-w-1575">
          <span className="text-lg text-bg-stone-border p-2">
            ⏪ Last match: <strong>{lastMatch.winnerName}</strong> beat{" "}
            <strong>{lastMatch.loserName}</strong>
          </span>
          <button
            onClick={handleUndo}
            className="p-2 bg-DEX text-white cursor-pointer rounded-xl"
          >
            ↩️ Undo Vote
          </button>
        </div>
      )}

      {/* Top 10 Movement Notice */}
      {topTenNotices.length > 0 && (
        <div className="flex flex-col gap-1 p-1 mb-1 bg-bg-quartz border border-bg-stone">
          <span className="text-lg">📈</span>
          <span>
            {topTenNotices.map((n, i) => (
              <span key={i}>
                <strong>{n.name}</strong>{" "}
                {n.type === "in" ? "moved into" : "fell out of"} top 10
                {i < topTenNotices.length - 1 ? ", " : ""}
              </span>
            ))}
          </span>
        </div>
      )}

      {eloRemovalNotices.length > 0 && (
        <div className="flex flex-col gap-1 p-1 mb-1 bg-bg-quartz border border-bg-stone">
          <span className="text-lg">💀</span>
          <span>
            {eloRemovalNotices.map((name, i) => (
              <span key={i}>
                <strong>{name}</strong> fell below 800 ELO and was removed
                {i < eloRemovalNotices.length - 1 ? ", " : ""}
              </span>
            ))}
          </span>
        </div>
      )}

      {/* Import/Export Controls */}
      <div className="flex flex-row gap-2 justify-center mb-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileImport}
          style={{ display: "none" }}
        />

        <button
          onClick={triggerImport}
          className="p-2 bg-button-add text-white cursor-pointer rounded-lg"
        >
          📥 Import CSV
        </button>

        <button
          onClick={exportData}
          className="p-2 bg-aquamarine text-white cursor-pointer rounded-lg"
        >
          💾 Export Backup
        </button>

        <button
          onClick={resetData}
          className="p-2 bg-remove text-white cursor-pointer rounded-lg"
        >
          🗑️ Reset
        </button>
      </div>

      <ControlsHint />

      {/* Battle Cards */}
      <div className="flex flew-row justify-center gap-5 mb-3">
        <BattleCard character={leftChar} handleVote={handleVote} />
        <div className="self-center align-middle text-4xl bold text-remove text-shadow-lg">
          VS
        </div>

        <BattleCard character={rightChar} handleVote={handleVote} />
      </div>

      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <button
          onClick={pickNewPair}
          style={{
            boxShadow: "0 4px 12px rgba(109, 78, 255, 0.3)",
          }}
          className="px-5 p-2 bg-purple-500 text-white rounded-lg"
        >
          Skip →
        </button>
      </div>

      {/* Leaderboard */}
      <Leaderboard characters={characters} />
      <CSVImportInstructions />
    </div>
  );
}
