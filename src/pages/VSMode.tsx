import { useEffect, useRef, useState } from "react";
import VSUserPanel from "../Components/VSUserPanel";
import type { ImportedCharacter } from "../Components/ImportExportControls";
import type { Character } from "../types/Character";
import type { User } from "../types/User";
import type { Matchup, Side } from "../types/Matchup";
import MatchupComponent from "../Components/MatchupComponent";
import type { Setting } from "../types/Settings";
import SettingsImport from "../Components/SettingsImport";

function randomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

function loadUser(storageKey: string, legacyKey: string, name: string): User {
  const savedUser = localStorage.getItem(storageKey);
  if (savedUser) return JSON.parse(savedUser);

  const savedCharacters = localStorage.getItem(legacyKey);
  if (savedCharacters) {
    return {
      name,
      characters: JSON.parse(savedCharacters),
      wins: 0,
    };
  }

  return { name, characters: [], wins: 0 };
}

const MAX_MATCHUPS = 10;

function shuffledIndices(length: number) {
  const indices = Array.from({ length }, (_, index) => index);
  for (let index = indices.length - 1; index > 0; index--) {
    const swapIndex = randomIndex(index + 1);
    [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
  }
  return indices;
}

export default function VSMode() {
  const [leftUser, setLeftUser] = useState<User>(() =>
    loadUser("vsLeftUser", "vsLeftCharacters", "Side A"),
  );
  const [rightUser, setRightUser] = useState<User>(() =>
    loadUser("vsRightUser", "vsRightCharacters", "Side B"),
  );
  const [matchupCount, setMatchupCount] = useState(1);
  const [matchups, setMatchups] = useState<Matchup[]>([]);
  const [settings, setSettings] = useState<Setting[]>(() => {
    const savedSettings = localStorage.getItem("vsSettings");
    return savedSettings ? JSON.parse(savedSettings) : [];
  });
  const availableMatchups = Math.min(
    leftUser.characters.length,
    rightUser.characters.length,
  );
  const maxMatchups = Math.min(MAX_MATCHUPS, availableMatchups);
  const leftFileInputRef = useRef<HTMLInputElement>(null);
  const rightFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("vsLeftUser", JSON.stringify(leftUser));
  }, [leftUser]);

  useEffect(() => {
    localStorage.setItem("vsRightUser", JSON.stringify(rightUser));
  }, [rightUser]);

  useEffect(() => {
    localStorage.setItem("vsSettings", JSON.stringify(settings));
  }, [settings]);

  const generateMatchups = () => {
    if (maxMatchups === 0) {
      return;
    }

    const count = Math.min(maxMatchups, Math.max(1, matchupCount));
    const leftIndices = shuffledIndices(leftUser.characters.length);
    const rightIndices = shuffledIndices(rightUser.characters.length);
    const newMatchups: Matchup[] = Array.from({ length: count }, (_, index) => {
      const leftIndex = leftIndices[index];
      const rightIndex = rightIndices[index];

      return {
        leftIndex,
        rightIndex,
        leftCharacter: leftUser.characters[leftIndex],
        rightCharacter: rightUser.characters[rightIndex],
        index,
        winner: null,
        setting:
          settings.length > 0
            ? settings[randomIndex(settings.length)]
            : undefined,
      };
    });

    setMatchups(newMatchups);
  };

  const handleImport = (side: Side, parsedCharacters: ImportedCharacter[]) => {
    const characters: Character[] = parsedCharacters.map((character) => ({
      ...character,
      wins: 0,
      losses: 0,
      elo: 1000,
    }));

    const nextLeftUser =
      side === "left" ? { ...leftUser, characters } : leftUser;
    const nextRightUser =
      side === "right" ? { ...rightUser, characters } : rightUser;

    if (side === "left") {
      setLeftUser(nextLeftUser);
    } else {
      setRightUser(nextRightUser);
    }

    const nextAvailableMatchups = Math.min(
      nextLeftUser.characters.length,
      nextRightUser.characters.length,
    );
    setMatchupCount((count) =>
      Math.min(count, MAX_MATCHUPS, Math.max(1, nextAvailableMatchups)),
    );

    setMatchups([]);
  };

  const chooseWinner = (matchupIndex: number, side: Side) => {
    const selectedMatchup = matchups[matchupIndex];
    if (!selectedMatchup || selectedMatchup.winner) return;

    if (side === "left") {
      setLeftUser((user) => ({ ...user, wins: user.wins + 1 }));
    } else {
      setRightUser((user) => ({ ...user, wins: user.wins + 1 }));
    }

    setMatchups((current) =>
      current.map((matchup, index) =>
        index === matchupIndex ? { ...matchup, winner: side } : matchup,
      ),
    );
  };

  return (
    <main className="p-2">
      <p className="mb-3 text-center text-sm bg-bg-rules py-2">
        To update characters, upload a CSV file with ID, Name and Source
        columns, in that order. Importing a new CSV replaces that side roster
        without resetting its score.
      </p>
      <SettingsImport settings={settings} onImport={setSettings} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
        <VSUserPanel
          user={leftUser}
          fileInputRef={leftFileInputRef}
          onNameChange={(name) => setLeftUser((user) => ({ ...user, name }))}
          onImport={(characters) => handleImport("left", characters)}
        />
        <div>
          <div className="flex flex-col items-center gap-2 mb-4">
            <label>
              Number of matchups (1–{maxMatchups || 1})
              <input
                type="number"
                min={1}
                max={maxMatchups || 1}
                value={matchupCount}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (Number.isFinite(value)) {
                    setMatchupCount(
                      Math.min(
                        maxMatchups || 1,
                        Math.max(1, Math.floor(value)),
                      ),
                    );
                  }
                }}
                className="block w-full p-1 border border-bg-stone rounded"
              />
            </label>
            <button
              onClick={generateMatchups}
              disabled={maxMatchups === 0}
              className="px-4 p-2 bg-purple-500 text-white rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Generate matchups
            </button>
          </div>
          {matchups.length > 0 ? (
            <section>
              <h2 className="text-2xl text-center underline mb-3">Matchups</h2>
              <div className="flex flex-col gap-2">
                {matchups.map((matchup) => {
                  return (
                    <MatchupComponent
                      key={matchup.index}
                      matchup={matchup}
                      chooseWinner={chooseWinner}
                    />
                  );
                })}
              </div>
            </section>
          ) : (
            <p className="p-6 text-center">
              Import a CSV for both sides, choose a matchup count, and generate
              the batch.
            </p>
          )}
        </div>
        <VSUserPanel
          user={rightUser}
          fileInputRef={rightFileInputRef}
          onNameChange={(name) => setRightUser((user) => ({ ...user, name }))}
          onImport={(characters) => handleImport("right", characters)}
        />
      </div>
    </main>
  );
}
