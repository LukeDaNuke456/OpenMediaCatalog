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
    <button type="button" className="btn btn-ghost btn-sm" onClick={toggle} aria-label="Toggle theme">
      {isLight ? "Dark" : "Light"}
    </button>
  );
}
