import { useState } from "react";
export function useLocalStorage<T>(
  key: string,
  initial: T,
): [T, (value: T) => void] {
  const [value, set] = useState<T>(() => {
    const stored = localStorage.getItem(key);
    return stored === null ? initial : JSON.parse(stored);
  });
  return [
    value,
    (next) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        alert("無法儲存，請檢查瀏覽器儲存空間。");
        throw new Error("Storage full");
      }
      set(next);
    },
  ];
}
