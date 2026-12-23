import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { scrollKey } from "~/lib/scrollKey";

const STORAGE_KEY = "libraryPosition";

interface LibraryPosition {
  search: string;
  scrollKey: string;
}

/** Remember the library's filters and scroll entry for this tab. */
export function useRememberLibraryPosition() {
  const location = useLocation();
  useEffect(() => {
    const position: LibraryPosition = { search: location.search, scrollKey: scrollKey(location) };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(position));
  }, [location]);
}

/** The last library position in this tab, or null when the library hasn't been visited. */
export function useLibraryPosition() {
  const [position, setPosition] = useState<LibraryPosition | null>(null);
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) setPosition(JSON.parse(saved));
  }, []);
  return position;
}
