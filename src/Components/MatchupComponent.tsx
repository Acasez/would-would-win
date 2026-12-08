import type { Matchup, Side } from "../types/Matchup";
import BattleCard from "./BattleCard";
import {
  writeCharacterDrag,
  readCharacterDrag,
} from "../utils/characterDrag";

type MatchupProps = {
  matchup: Matchup;
  chooseWinner: (matchupIndex: number, side: Side) => void;
  leftName?: string;
  rightName?: string;
  onDropCharacter?: (
    matchupIndex: number,
    side: Side,
    payload: NonNullable<ReturnType<typeof readCharacterDrag>>,
  ) => void;
  enableReassignment?: boolean;
  showStats?: boolean;
};

export default function MatchupComponent({
  matchup,
  chooseWinner,
  leftName = "Left",
  rightName = "Right",
  onDropCharacter,
  enableReassignment = false,
  showStats = false,
}: MatchupProps) {
  const handleDrop = (
    event: React.DragEvent<HTMLDivElement>,
    side: Side,
  ) => {
    event.preventDefault();
    if (matchup.winner !== null || !onDropCharacter) return;

    const payload = readCharacterDrag(event.dataTransfer);
    if (payload) onDropCharacter(matchup.index, side, payload);
  };

  const renderSide = (
    side: Side,
    name: string,
    character: Matchup["leftCharacter"],
    characterIndex: number | null,
  ) => (
    <div
      onDragOver={
        enableReassignment ? (event) => event.preventDefault() : undefined
      }
      onDrop={
        enableReassignment
          ? (event) => handleDrop(event, side)
          : undefined
      }
      className={
        enableReassignment
          ? "min-w-0 flex-1 rounded border border-dashed border-bg-stone p-2"
          : "min-w-0 flex-1"
      }
    >
      {enableReassignment && (
        <p className="mb-1 text-center text-sm font-semibold">{name}</p>
      )}
      {character && characterIndex !== null ? (
        <div
          draggable={enableReassignment && matchup.winner === null}
          onDragStart={
            enableReassignment
              ? (event) =>
                  writeCharacterDrag(event.dataTransfer, {
                    side,
                    characterIndex,
                    sourceMatchupIndex: matchup.index,
                  })
              : undefined
          }
        >
          <BattleCard
            character={character}
            handleVote={() => chooseWinner(matchup.index, side)}
            showStats={showStats}
          />
        </div>
      ) : enableReassignment ? (
        <div className="flex min-h-24 items-center justify-center text-center text-sm text-text-flavor">
          Drop a character here
        </div>
      ) : null}
    </div>
  );

  return (
    <article key={matchup.index} className="p-3 bg-bg-quartz rounded-lg">
      <div className="flex flex-row justify-center items-center gap-3">
        {renderSide("left", leftName, matchup.leftCharacter, matchup.leftIndex)}
        <div className="self-center text-2xl text-remove text-shadow-lg">
          VS
        </div>
        {renderSide(
          "right",
          rightName,
          matchup.rightCharacter,
          matchup.rightIndex,
        )}
      </div>
      {matchup.winner &&
        matchup.leftCharacter &&
        matchup.rightCharacter && (
          <p className="mt-2 text-center">
            Winner:{" "}
            {matchup.winner === "left"
              ? matchup.leftCharacter.name
              : matchup.rightCharacter.name}
          </p>
        )}
      {matchup.setting && (
        <section className="mt-3 border-t border-bg-stone pt-2">
          <h3 className="text-center font-semibold">
            Setting: {matchup.setting.place}
          </h3>
          <p className="text-center">
            {matchup.setting.type}
            {matchup.setting.time ? ` · ${matchup.setting.time}` : ""}
            {matchup.setting.timeLimit
              ? ` · Time limit: ${matchup.setting.timeLimit}`
              : ""}
            {matchup.setting.distance !== undefined
              ? ` · Distance: ${matchup.setting.distance} m`
              : ""}
          </p>
          {matchup.setting.rules && <p>Rules: {matchup.setting.rules}</p>}
          {matchup.setting.equipment && (
            <p>Equipment: {matchup.setting.equipment}</p>
          )}
        </section>
      )}
    </article>
  );
}
