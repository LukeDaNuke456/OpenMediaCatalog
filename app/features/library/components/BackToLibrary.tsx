import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { useLibraryPosition } from "../libraryPosition";

/** Returns to the library with the filters and scroll position it was left with. */
export function BackToLibrary() {
  const position = useLibraryPosition();
  return (
    <Link
      to={{ pathname: "/", search: position?.search }}
      state={position && { scrollKey: position.scrollKey }}
      viewTransition
      className="btn btn-ghost self-start text-base"
    >
      <ArrowLeft className="size-5" /> Library
    </Link>
  );
}
