import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

/** Switches between the DaisyUI dark and light themes and remembers the choice. */
export function ThemeToggle() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    setIsLight(document.documentElement.dataset.theme === "light");
  }, []);

  function toggle() {
    const theme = isLight ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    setIsLight(!isLight);
  }

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm btn-square"
      onClick={toggle}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
    >
      {isLight ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </button>
  );
}
