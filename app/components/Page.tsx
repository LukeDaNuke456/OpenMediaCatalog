import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";

interface PageProps {
  children: ReactNode;
  /** Content for the middle of the header, e.g. a search box. */
  headerContent?: ReactNode;
  width?: "narrow" | "wide";
}

/** Standard page frame: the app header plus a centered content area. */
export function Page({ children, headerContent, width = "narrow" }: PageProps) {
  const widthClass = width === "wide" ? "max-w-[1800px] p-4" : "max-w-5xl p-4 md:p-8";
  return (
    <>
      <AppHeader>{headerContent}</AppHeader>
      <main className={`mx-auto space-y-6 ${widthClass}`}>{children}</main>
    </>
  );
}
