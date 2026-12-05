import ImportExportControls, {
  type ImportedCharacter,
} from "./ImportExportControls";
import type { User } from "../types/User";
import CharacterDisplay from "./CharacterDisplay";

type VSUserPanelProps = {
  user: User;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onNameChange: (name: string) => void;
  onImport: (characters: ImportedCharacter[]) => void;
};

export default function VSUserPanel({
  user,
  fileInputRef,
  onNameChange,
  onImport,
}: VSUserPanelProps) {
  return (
    <section className="p-3 bg-green-100 rounded-lg text-center max-w-100">
      <label className="block">
        <span className="text-xl">User name</span>
        <input
          type="text"
          value={user.name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Enter a name"
          maxLength={40}
          className="block w-full mt-1 p-2 rounded border border-bg-stone"
        />
      </label>
      <p className="mt-2">{user.characters.length} characters loaded</p>
      <p>Wins: {user.wins}</p>
      <ImportExportControls
        fileInputRef={fileInputRef}
        onImport={onImport}
        importLabel={`📥 Update character list`}
      />
      {user.characters.map((character) => (
        <CharacterDisplay char={character} />
      ))}
    </section>
  );
}
