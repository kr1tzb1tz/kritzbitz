"use client";

import { createContext, useContext, useState } from "react";

const LogoModeContext = createContext({
  logoMode: "wave",
  replayKey: 0,
  setLogoMode: () => {},
});

export function LogoModeProvider({ children }) {
  const [logoMode, setMode] = useState("wave");
  const [replayKey, setReplayKey] = useState(0);

  const setLogoMode = (nextMode) => {
    setMode(nextMode);
    setReplayKey((k) => k + 1);
  };

  return (
    <LogoModeContext.Provider value={{ logoMode, replayKey, setLogoMode }}>
      {children}
    </LogoModeContext.Provider>
  );
}

export function useLogoMode() {
  return useContext(LogoModeContext);
}
