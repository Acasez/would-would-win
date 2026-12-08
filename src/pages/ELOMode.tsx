import { useState, useEffect, useRef, useCallback } from "react";
import ControlsHint from "../Components/ControlsHint";
import CSVImportInstructions from "../Components/CSVImportInstructions";
import Leaderboard from "../Components/Leaderboard";
import { MIN_ELO_BEFORE_DROPPING } from "../consts/EloConsts";
import { EXAMPLE_CHARS } from "../consts/ExampleChars";
import type { Character } from "../types/Character";
import type { MatchHistory } from "../types/MatchHistory";
import type { ImportedCharacter } from "../Components/ImportExportControls";
import { calculateNewElo } from "../utils/calculateElo";
import { getRandomPair } from "../utils/getRandomPair";
import ImportExportControls from "../Components/ImportExportControls";
import MatchupComponent from "../Components/MatchupComponent";
import SettingsImport from "../Components/SettingsImport";
import type { Matchup } from "../types/Matchup";
import type { Setting } from "../types/Settings";

function randomSetting(settings: Setting[]) {
  return settings[Math.floor(Math.random() * settings.length)] ?? null;
}

export default function ELOMode() {
  const [characters, setCharacters] = useState<Character[]>(() => {
    const saved = localStorage.getItem("battleCharacters");
    return saved ? JSON.parse(saved) : EXAMPLE_CHARS;
  });
  const [settings, setSettings] = useState<Setting[]>(() => {
    const saved = localStorage.getItem("eloSettings");
    return saved ? JSON.parse(saved) : [];
  });
  const [settingsEnabled, setSettingsEnabled] = useState(
    () => localStorage.getItem("eloSettingsEnabled") === "true",
  );
  const [initialPair] = useState(() => getRandomPair(characters));
  const [leftChar, setLeftChar] = useState<Character | null>(
    initialPair?.[0] ?? null,
  );
  const [rightChar, setRightChar] = useState<Character | null>(
    initialPair?.[1] ?? null,
  );
  const [currentSetting, setCurrentSetting] = useState<Setting | null>(() =>
    settingsEnabled ? randomSetting(settings) : null,
  );
  const [lastMatch, setLastMatch] = useState<MatchHistory | null>(null);
  const [topTenNotices, setTopTenNotices] = useState<
    {
      name: string;
      type: "in" | "out";
    }[]
  >([]);
  const [eloRemovalNotices, setEloRemovalNotices] = useState<string[]>([]);
  const topTenRef = useRef<number[]>([]); // Store IDs of previous top 10
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (parsedData: ImportedCharacter[]) => {
    const battledChars = characters.filter((c) => c.wins > 0 || c.losses > 0);
    const existingIds = new Set(battledChars.map((c) => c.id));
    const newCharacters: Character[] = parsedData
      .filter((c) => !existingIds.has(c.id))
      .map((c) => ({ ...c, wins: 0, losses: 0, elo: 1000 }));
    const droppedCount = characters.length - battledChars.length;

    setCharacters([...battledChars, ...newCharacters]);
    alert(
      `Imported ${newCharacters.length} character(s).\n` +
        `${droppedCount > 0 ? `Removed ${droppedCount} demo character(s) with no match history.` : ""}`,
    );
  };

  const resetData = () => {
    if (confirm("Are you sure? This will delete all battle history!")) {
      localStorage.removeItem("battleCharacters");
      localStorage.removeItem("eloSettings");
      localStorage.removeItem("eloSettingsEnabled");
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

  const pickNewPair = useCallback(() => {
    const pair = getRandomPair(characters);
    if (!pair) return;

    setLeftChar(pair[0]);
    setRightChar(pair[1]);
    setCurrentSetting(settingsEnabled ? randomSetting(settings) : null);
  }, [characters, settings, settingsEnabled]);

  const handleSettingsToggle = (enabled: boolean) => {
    setSettingsEnabled(enabled);
    setCurrentSetting(enabled ? randomSetting(settings) : null);
  };

  useEffect(() => {
    if (characters.length > 0) {
      localStorage.setItem("battleCharacters", JSON.stringify(characters));
    }
  }, [characters]);

  useEffect(() => {
    localStorage.setItem("eloSettings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("eloSettingsEnabled", String(settingsEnabled));
  }, [settingsEnabled]);

  const MIN_CHARS_FOR_TOP_TEN_NOTICES = 30;
  const updateTopTen = (updatedChars: Character[]) => {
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
        prevSetting: currentSetting,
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
    [leftChar, rightChar, characters, currentSetting, pickNewPair],
  );

  const handleUndo = useCallback(() => {
    if (!lastMatch) return;

    setCharacters(lastMatch.prevCharacters);
    setLeftChar(lastMatch.prevLeft);
    setRightChar(lastMatch.prevRight);
    setCurrentSetting(lastMatch.prevSetting ?? null);
    setLastMatch(null);
  }, [lastMatch]);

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
          <span className="text-lg self-center">📈 Top Ten Change</span>
          <span>
            {topTenNotices.map((n, i) => (
              <div key={i} className="text-center text-black">
                <strong>{n.name}</strong>{" "}
                {n.type === "in" ? "moved into" : "fell out of"} top 10
                {i < topTenNotices.length - 1 ? ", " : ""}
              </div>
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

      <ImportExportControls
        fileInputRef={fileInputRef}
        onImport={handleImport}
        onExport={exportData}
        onReset={resetData}
      />
      <SettingsImport
        settings={settings}
        onImport={(importedSettings) => {
          setSettings(importedSettings);
          if (settingsEnabled) {
            setCurrentSetting(randomSetting(importedSettings));
          }
        }}
      />
      <label className="mb-3 flex justify-center gap-2">
        <input
          type="checkbox"
          checked={settingsEnabled}
          disabled={settings.length === 0}
          onChange={(event) => handleSettingsToggle(event.target.checked)}
        />
        Use a random setting for each matchup
      </label>

      <ControlsHint />

      <div className="mb-3 flex flex-row justify-center gap-5">
        <MatchupComponent
          matchup={{
            leftIndex: characters.findIndex((character) => character.id === leftChar.id),
            rightIndex: characters.findIndex((character) => character.id === rightChar.id),
            leftCharacter: leftChar,
            rightCharacter: rightChar,
            winner: null,
            index: 0,
            setting: currentSetting ?? undefined,
          } satisfies Matchup}
          chooseWinner={(_, side) =>
            handleVote(side === "left" ? leftChar.id : rightChar.id)
          }
          showStats
        />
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
