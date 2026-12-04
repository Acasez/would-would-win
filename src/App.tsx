import { useState } from "react";
import Header from "./Components/Header";
import ELOMode from "./pages/ELOMode";
import VSMode from "./pages/VSMode";

export default function App() {
  const [mode, setMode] = useState<"elo" | "vs">("elo");

  return (
    <div className="">
      <Header setMode={setMode} mode={mode} />
      <nav
        className="flex justify-center gap-2 p-2"
        aria-label="Battle mode"
      ></nav>
      {mode === "elo" ? <ELOMode /> : <VSMode />}
    </div>
  );
}
