const LEADING_ARTICLE = /^(the|a|an)\s+(.+)$/i;

/** "The Movie Name" -> "Movie Name, The" (used as the sort key). */
export function toSortTitle(title: string): string {
  const trimmed = title.trim().replace(/\s+/g, " ");
  const match = trimmed.match(LEADING_ARTICLE);
  return match ? `${match[2]}, ${match[1]}` : trimmed;
}
