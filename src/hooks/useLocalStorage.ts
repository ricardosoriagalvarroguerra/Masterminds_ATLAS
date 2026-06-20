// useLocalStorage — useState that mirrors to localStorage.

import { useEffect, useState } from "react";
import { loadJSON, saveJSON } from "../lib/storage";

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => loadJSON(key, initial));
  useEffect(() => {
    saveJSON(key, value);
  }, [key, value]);
  return [value, setValue] as const;
}
