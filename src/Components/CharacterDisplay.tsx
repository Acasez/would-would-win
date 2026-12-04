import type { Character } from "../types/Character";

interface CharacterDisplayProps {
  char: Character;
  index?: number;
  totalMatches?: number;
  winRate?: string | 0;
}

export default function CharacterDisplay({
  char,
  index,
  totalMatches,
  winRate,
}: CharacterDisplayProps) {
  return (
    <tr key={char.id} className="border-b border-bg-obsidian">
      {index && (
        <td
          style={{
            padding: "0.75rem",
            fontWeight: index < 3 ? "bold" : "normal",
          }}
        >
          {index + 1}
        </td>
      )}
      <td className="p-1">{char.name}</td>
      <td className="text-text-flavor text-sm">{char.source}</td>
      {char.elo != 1000 && (
        <td
          style={{
            padding: "0.75rem",
            textAlign: "right",
            fontWeight: "bold",
          }}
        >
          {char.elo}
        </td>
      )}
      {totalMatches && (
        <td style={{ padding: "0.75rem", textAlign: "right" }}>
          {totalMatches > 0 ? `${winRate}%` : "N/A"}
        </td>
      )}
    </tr>
  );
}
