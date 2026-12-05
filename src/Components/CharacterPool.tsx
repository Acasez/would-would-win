import type { Character } from "../types/Character";
import type { Side } from "../types/Matchup";
import { writeCharacterDrag } from "../utils/characterDrag";

type CharacterPoolProps = {
  side: Side;
  name: string;
  characters: Character[];
  candidateIndices: number[];
  assignedIndices: number[];
};

export default function CharacterPool({
  side,
  name,
  characters,
  candidateIndices,
  assignedIndices,
}: CharacterPoolProps) {
  const availableIndices = candidateIndices.filter(
    (index) => !assignedIndices.includes(index),
  );

  return (
    <section className="rounded border border-bg-stone p-2 max-w-75">
      <h3 className="mb-2 text-center font-semibold">
        {name} characters to assign
      </h3>
      {availableIndices.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-2">
          {availableIndices.map((index) => {
            const character = characters[index];
            if (!character) return null;

            return (
              <button
                key={`${character.id}-${index}`}
                type="button"
                draggable
                onDragStart={(event) =>
                  writeCharacterDrag(event.dataTransfer, {
                    side,
                    characterIndex: index,
                  })
                }
                className="cursor-grab rounded border border-bg-stone bg-white p-2 active:cursor-grabbing"
              >
                {character.name}
                <span className="block text-xs text-text-flavor">
                  {character.source}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-center text-sm">All selected characters assigned</p>
      )}
    </section>
  );
}
