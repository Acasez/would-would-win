import { useState } from "react";
import Header from "./Components/Header";
import ELOMode from "./pages/ELOMode";
import VSMode from "./pages/VSMode";
import type { Modes } from "./types/Modes";

export default function App() {
  const [mode, setMode] = useState<Modes>("Elo");

  return (
    <div className="">
      <Header setMode={setMode} mode={mode} />
      <nav
        className="flex justify-center gap-2 p-2"
        aria-label="Battle mode"
      ></nav>
      {mode === "Elo" ? <ELOMode /> : <VSMode />}
    </div>
  );
}
