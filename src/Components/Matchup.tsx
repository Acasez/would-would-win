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
    </article>
  );
}
