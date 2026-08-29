const SPOILER_PATTERNS = [
  /\b\d+\s*[-–:]\s*\d+\b/,
  /\b(beat|beaten|thrashed|defeated|won|lost|drew|drawn|held to|edged past|knocked out)\b/i,
  /\b(victory|defeat|comeback|clean sheet)\b/i,
  /\b[WDL](?:\s*[-–]\s*[WDL]){2,}\b/,
  /\bunbeaten (run|in)\b/i,
  /\b(scored|netted|assisted)\b.*\b(last|recent|previous)\b/i,
];

export function findSpoilers(markdown) {
  return markdown
    .split('\n')
    .map((line, index) => ({ line: line.trim(), number: index + 1 }))
    .filter(({ line }) => SPOILER_PATTERNS.some((pattern) => pattern.test(line)))
    .filter(({ line }) => !/\d+\s*[-–:]\s*\d+\s*(MSK|msk)/.test(line))
    .filter(({ line }) => !/^\*{0,2}Prediction:?\*{0,2}/i.test(line));
}
