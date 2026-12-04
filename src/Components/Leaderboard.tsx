import type { Character } from "../types/Character";
import CharacterDisplay from "./CharacterDisplay";

// Leaderboard.tsx
interface LeaderboardProps {
  characters: Character[];
}

const CHARACTERS_TO_DISPLAY = 10;

export default function Leaderboard({ characters }: LeaderboardProps) {
  return (
    <div className="mt-2 max-w-225 block mx-auto">
      <h2 className="text-2xl underline text-center">
        🏆 Leaderboard ({characters.length} characters)
      </h2>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead className="border-b-2 border-bg-obsidian">
            <tr>
              <th style={{ padding: "0.75rem", textAlign: "left" }}>Rank</th>
              <th style={{ padding: "0.75rem", textAlign: "left" }}>Name</th>
              <th style={{ padding: "0.75rem", textAlign: "left" }}>Source</th>
              <th style={{ padding: "0.75rem", textAlign: "right" }}>ELO</th>
              <th style={{ padding: "0.75rem", textAlign: "right" }}>
                Win Rate
              </th>
            </tr>
          </thead>
          <tbody>
            {[...characters]
              .sort((a, b) => b.elo - a.elo)
              .slice(0, CHARACTERS_TO_DISPLAY)
              .map((char, index) => {
                const totalMatches = char.wins + char.losses;
                const winRate =
                  totalMatches > 0
                    ? ((char.wins / totalMatches) * 100).toFixed(0)
                    : 0;

                return (
                  <CharacterDisplay
                    key={char.name}
                    char={char}
                    index={index}
                    winRate={winRate}
                    totalMatches={totalMatches}
                  />
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
