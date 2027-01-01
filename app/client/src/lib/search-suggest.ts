const SUGGESTION_STOP = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "as", "os", "em", "no", "na", "um", "uma", "para", "por", "com", "que", "se", "ao"]);

export function suggestionTerms(query: string) {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 2 && !SUGGESTION_STOP.has(term));
}
