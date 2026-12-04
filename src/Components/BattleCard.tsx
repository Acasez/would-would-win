import type { Character } from "../types/Character";

interface BattleCardProps {
  character: Character;
  handleVote: (characterId: number) => void;
  showStats?: boolean;
}

export default function BattleCard({
  character,
  handleVote,
  showStats = true,
}: BattleCardProps) {
  return (
    <div
      onClick={() => handleVote(character.id)}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      style={{
        transition: "transform 0.2s",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
      className="p-5 bg-gray-100 rounded-2xl cursor-pointer border border-gray-300"
    >
      <h2 className="text-lg">{character.name}</h2>
      <p className="text-text-flavor">{character.source}</p>
      {showStats && (
        <div className="mt-3">
          <strong>ELO: {character.elo}</strong>
          <br />
          Record: {character.wins}W - {character.losses}L
        </div>
      )}
    </div>
  );
}
