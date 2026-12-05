import type { Matchup, Side } from "../types/Matchup";
import BattleCard from "./BattleCard";

interface MatchupProps {
  matchup: Matchup;
  chooseWinner: (matchupIndex: number, side: Side) => void;
}

export default function MatchupComponent({
  matchup,
  chooseWinner,
}: MatchupProps) {
  return (
    <article key={matchup.index} className="p-3 bg-bg-quartz rounded-lg">
      <div className="flex flex-row justify-center items-center gap-3">
        <BattleCard
          character={matchup.leftCharacter}
          handleVote={() => chooseWinner(matchup.index, "left")}
          showStats={false}
        />
        <div className="self-center text-2xl text-remove text-shadow-lg">
          VS
        </div>
        <BattleCard
          character={matchup.rightCharacter}
          handleVote={() => chooseWinner(matchup.index, "right")}
          showStats={false}
        />
      </div>
      {matchup.winner && (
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
