import { useEffect, useRef, useState } from "react";
import BattleCard from "../Components/BattleCard";
import type { Character } from "../types/Character";
import { parseCSV } from "../utils/importCharacters";

type Side = "left" | "right";

function randomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

export default function VSMode() {
  const [leftCharacters, setLeftCharacters] = useState<Character[]>(() => {
    const saved = localStorage.getItem("vsLeftCharacters");
    return saved ? JSON.parse(saved) : [];
  });
  const [rightCharacters, setRightCharacters] = useState<Character[]>(() => {
    const saved = localStorage.getItem("vsRightCharacters");
    return saved ? JSON.parse(saved) : [];
  });
  const [matchup, setMatchup] = useState(() => ({
    left: leftCharacters.length > 0 ? randomIndex(leftCharacters.length) : null,
    right:
      rightCharacters.length > 0 ? randomIndex(rightCharacters.length) : null,
  }));
  const leftFileInputRef = useRef<HTMLInputElement>(null);
  const rightFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("vsLeftCharacters", JSON.stringify(leftCharacters));
  }, [leftCharacters]);

  useEffect(() => {
    localStorage.setItem("vsRightCharacters", JSON.stringify(rightCharacters));
  }, [rightCharacters]);

  const pickNewMatchup = (
    leftRoster = leftCharacters,
    rightRoster = rightCharacters,
  ) => {
    if (leftRoster.length === 0 || rightRoster.length === 0) {
      setMatchup({ left: null, right: null });
      return;
    }

    setMatchup({
      left: randomIndex(leftRoster.length),
      right: randomIndex(rightRoster.length),
    });
  };

  const handleImport = (side: Side, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const input = event.currentTarget;
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const content = loadEvent.target?.result;
      if (typeof content !== "string") {
        alert("Could not read the selected CSV file.");
        input.value = "";
        return;
      }

      const parsedCharacters = parseCSV(content);
      if (parsedCharacters.length === 0) {
        alert("No valid characters found in CSV!");
        input.value = "";
        return;
      }

      const importedCharacters: Character[] = parsedCharacters.map(
        (character) => ({
          ...character,
          wins: 0,
          losses: 0,
          elo: 1000,
        }),
      );

      const nextLeft =
        side === "left" ? importedCharacters : leftCharacters;
      const nextRight =
        side === "right" ? importedCharacters : rightCharacters;

      if (side === "left") {
        setLeftCharacters(importedCharacters);
      } else {
        setRightCharacters(importedCharacters);
      }

      pickNewMatchup(nextLeft, nextRight);
      input.value = "";
    };
    reader.onerror = () => {
      alert("Could not read the selected CSV file.");
      input.value = "";
    };
    reader.readAsText(file);
  };

  const chooseWinner = (side: Side) => {
    const selectedIndex = matchup[side];
    if (selectedIndex === null) return;

    if (side === "left") {
      setLeftCharacters((characters) =>
        characters.map((character, index) =>
          index === selectedIndex
            ? { ...character, wins: character.wins + 1 }
            : character,
        ),
      );
    } else {
      setRightCharacters((characters) =>
        characters.map((character, index) =>
          index === selectedIndex
            ? { ...character, wins: character.wins + 1 }
            : character,
        ),
      );
    }

    pickNewMatchup();
  };

  const leftCharacter =
    matchup.left === null ? null : leftCharacters[matchup.left];
  const rightCharacter =
    matchup.right === null ? null : rightCharacters[matchup.right];

  return (
    <main className="p-2 mx-5">
      <div className="grid gap-4 mb-4 md:grid-cols-2">
        {(
          [
            {
              side: "left",
              title: "Side A",
              characters: leftCharacters,
              inputRef: leftFileInputRef,
            },
            {
              side: "right",
              title: "Side B",
              characters: rightCharacters,
              inputRef: rightFileInputRef,
            },
          ] as const
        ).map(({ side, title, characters, inputRef }) => (
          <section
            key={side}
            className="p-3 bg-bg-quartz rounded-lg text-center"
          >
            <h2 className="text-xl">{title}</h2>
            <p>{characters.length} characters loaded</p>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => handleImport(side, event)}
              className="hidden"
              aria-label={`Upload CSV for ${title}`}
            />
            <button
              onClick={() => inputRef.current?.click()}
              className="mt-2 p-2 bg-button-add text-white cursor-pointer rounded-lg"
            >
              📥 Import {title} CSV
            </button>
          </section>
        ))}
      </div>

      <p className="mb-3 text-center text-sm">
        Each CSV should have <code>ID</code>, <code>Name</code>, and{" "}
        <code>Source</code> columns, in that order. Importing a new CSV replaces
        that side&apos;s roster and resets its win counts.
      </p>

      {leftCharacter && rightCharacter ? (
        <>
          <div className="flex flex-row justify-center items-center gap-5 mb-3">
            <div className="text-center">
              <BattleCard
                character={leftCharacter}
                handleVote={() => chooseWinner("left")}
                showStats={false}
              />
              <p className="mt-1">Wins: {leftCharacter.wins}</p>
            </div>
            <div className="self-center text-4xl text-remove text-shadow-lg">
              VS
            </div>
            <div className="text-center">
              <BattleCard
                character={rightCharacter}
                handleVote={() => chooseWinner("right")}
                showStats={false}
              />
              <p className="mt-1">Wins: {rightCharacter.wins}</p>
            </div>
          </div>
          <div className="flex justify-center">
            <button
              onClick={() => pickNewMatchup()}
              className="px-5 p-2 bg-purple-500 text-white rounded-lg cursor-pointer"
            >
              Next matchup →
            </button>
          </div>
        </>
      ) : (
        <p className="p-6 text-center">
          Import a CSV for both sides to generate a matchup.
        </p>
      )}
    </main>
  );
}