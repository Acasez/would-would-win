import { useEffect, useRef, useState } from "react";
import BattleCard from "../Components/BattleCard";
import ImportExportControls, {
  type ImportedCharacter,
} from "../Components/ImportExportControls";
import type { Character } from "../types/Character";
import type { User } from "../types/User";

type Side = "left" | "right";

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

export default function VSMode() {
  const [leftUser, setLeftUser] = useState<User>(() =>
    loadUser("vsLeftUser", "vsLeftCharacters", "Side A"),
  );
  const [rightUser, setRightUser] = useState<User>(() =>
    loadUser("vsRightUser", "vsRightCharacters", "Side B"),
  );
  const [matchup, setMatchup] = useState(() => ({
    left:
      leftUser.characters.length > 0
        ? randomIndex(leftUser.characters.length)
        : null,
    right:
      rightUser.characters.length > 0
        ? randomIndex(rightUser.characters.length)
        : null,
  }));
  const leftFileInputRef = useRef<HTMLInputElement>(null);
  const rightFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("vsLeftUser", JSON.stringify(leftUser));
  }, [leftUser]);

  useEffect(() => {
    localStorage.setItem("vsRightUser", JSON.stringify(rightUser));
  }, [rightUser]);

  const pickNewMatchup = (
    leftRoster = leftUser.characters,
    rightRoster = rightUser.characters,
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

  const handleImport = (side: Side, parsedCharacters: ImportedCharacter[]) => {
    const characters: Character[] = parsedCharacters.map((character) => ({
      ...character,
      wins: 0,
      losses: 0,
      elo: 1000,
    }));

    const nextLeftUser =
      side === "left"
        ? { ...leftUser, characters, wins: 0 }
        : leftUser;
    const nextRightUser =
      side === "right"
        ? { ...rightUser, characters, wins: 0 }
        : rightUser;

    if (side === "left") {
      setLeftUser(nextLeftUser);
    } else {
      setRightUser(nextRightUser);
    }

    pickNewMatchup(nextLeftUser.characters, nextRightUser.characters);
  };

  const chooseWinner = (side: Side) => {
    if (matchup[side] === null) return;

    if (side === "left") {
      setLeftUser((user) => ({ ...user, wins: user.wins + 1 }));
    } else {
      setRightUser((user) => ({ ...user, wins: user.wins + 1 }));
    }

    pickNewMatchup();
  };

  const leftCharacter =
    matchup.left === null ? null : leftUser.characters[matchup.left];
  const rightCharacter =
    matchup.right === null ? null : rightUser.characters[matchup.right];

  return (
    <main className="p-2 mx-5">
      <div className="grid gap-4 mb-4 md:grid-cols-2">
        {(
          [
            {
              side: "left",
              user: leftUser,
              inputRef: leftFileInputRef,
            },
            {
              side: "right",
              user: rightUser,
              inputRef: rightFileInputRef,
            },
          ] as const
        ).map(({ side, user, inputRef }) => (
          <section
            key={side}
            className="p-3 bg-bg-quartz rounded-lg text-center"
          >
            <h2 className="text-xl">{user.name}</h2>
            <p>{user.characters.length} characters loaded</p>
            <p>Wins: {user.wins}</p>
            <ImportExportControls
              fileInputRef={inputRef}
              onImport={(characters) => handleImport(side, characters)}
              importLabel={`📥 Import ${user.name} CSV`}
            />
          </section>
        ))}
      </div>

      <p className="mb-3 text-center text-sm">
        Each CSV should have <code>ID</code>, <code>Name</code>, and{" "}
        <code>Source</code> columns, in that order. Importing a new CSV replaces
        that side&apos;s roster and resets its score.
      </p>

      {leftCharacter && rightCharacter ? (
        <>
          <div className="flex flex-row justify-center items-center gap-5 mb-3">
            <BattleCard
              character={leftCharacter}
              handleVote={() => chooseWinner("left")}
              showStats={false}
            />
            <div className="self-center text-4xl text-remove text-shadow-lg">
              VS
            </div>
            <BattleCard
              character={rightCharacter}
              handleVote={() => chooseWinner("right")}
              showStats={false}
            />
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
