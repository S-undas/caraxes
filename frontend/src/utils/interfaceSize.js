import { useEffect, useState } from "react";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { currentMonitor } from "@tauri-apps/api/window";

const STORAGE_KEY = "caraxes.interfaceSize";
export const INTERFACE_SIZES = [80, 90, 100, 110, 125, 150];

function loadSize() {
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  return INTERFACE_SIZES.includes(saved) ? saved : null;
}

function sizeForScreen(width, height) {
  if (width >= 3200 && height >= 1800) return 150;
  if (width >= 2400 && height >= 1350) return 125;
  return 100;
}

// A chosen size of null means automatic
export function useInterfaceSize() {
  const [chosen, setChosen] = useState(loadSize);
  const [automatic, setAutomatic] = useState(100);
  const percent = chosen ?? automatic;

  useEffect(() => {
    currentMonitor().then(
      (monitor) => {
        if (!monitor) return;
        const { width, height } = monitor.size.toLogical(monitor.scaleFactor);
        setAutomatic(sizeForScreen(width, height));
      },
      () => {},
    );
  }, []);

  useEffect(() => {
    getCurrentWebview()
      .setZoom(percent / 100)
      .catch(() => {});
  }, [percent]);

  useEffect(() => {
    if (chosen === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, String(chosen));
  }, [chosen]);

  useEffect(() => {
    function onKey(e) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      if (e.key === "0") {
        setChosen(null);
      } else if (e.key === "+" || e.key === "=") {
        setChosen(INTERFACE_SIZES.find((size) => size > percent) ?? percent);
      } else if (e.key === "-") {
        setChosen(INTERFACE_SIZES.findLast((size) => size < percent) ?? percent);
      } else {
        return;
      }
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [percent]);

  return { chosen, automatic, setChosen };
}
