import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "deutschdeck-visuals-enabled";
const CHANGE_EVENT = "deutschdeck-visuals-change";

export function readStudyVisualsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "true" || raw === "1") return true;
    return false;
  } catch {
    return false;
  }
}

export function setStudyVisualsEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
    window.dispatchEvent(new CustomEvent<boolean>(CHANGE_EVENT, { detail: enabled }));
  } catch {
    // ignore storage errors
  }
}

export function useStudyVisualsEnabled(): [boolean, (next: boolean) => void] {
  const [enabled, setEnabled] = useState<boolean>(readStudyVisualsEnabled);

  useEffect(() => {
    const onChange = (e: Event) => {
      const ce = e as CustomEvent<boolean>;
      if (typeof ce.detail === "boolean") setEnabled(ce.detail);
      else setEnabled(readStudyVisualsEnabled());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setEnabled(readStudyVisualsEnabled());
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const update = useCallback((next: boolean) => {
    setEnabled(next);
    setStudyVisualsEnabled(next);
  }, []);

  return [enabled, update];
}
